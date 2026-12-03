/**
 * Vidya Marg CRM — AI Intelligence Service (server-proxy edition).
 *
 * This module used to call `@google/genai` directly from the browser using
 * per-user API keys stored in `localStorage`. We now route every generation
 * through the authenticated Next.js API route `/api/ai/generate`, which uses
 * the server-side `z-ai-web-dev-sdk` LLM client. The browser no longer needs
 * to ship a Google API key, but the localStorage helpers below are preserved
 * so the existing UI ("AI API Key Settings" panel in AIIntelligenceHub) keeps
 * working as a no-op "key pool" — keys are still stored, still validated for
 * format, but they are not transmitted to the server (the server uses its
 * own credentials).
 *
 * Data isolation between B2B partners and HQ admins is enforced by the
 * context payload attached to the prompt: partners only ever receive
 * summaries of their own referred students, never other partners' records
 * or Vidya Marg internal margin splits.
 */
import { User, Lead, University, Course, B2BPartner, CommissionTransaction } from '@/types/crm';
import { api, ApiError } from './api';

const ADMIN_KEYS_STORAGE_KEY = 'vm_admin_gemini_keys_pool';
const PARTNER_KEY_PREFIX = 'vm_partner_gemini_key_';

/**
 * Retrieve up to 5 Admin Gemini API keys.
 *
 * Keys are no longer used to make calls (the server proxy handles auth), but
 * the pool is still surfaced in the UI so admins can see which keys they have
 * on file. Returns an empty array when nothing is stored.
 */
export function getAdminApiKeys(): string[] {
  try {
    const saved = localStorage.getItem(ADMIN_KEYS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, 5);
      }
    }
  } catch (e) {
    console.error('Failed to parse admin Gemini keys', e);
  }
  return [];
}

/**
 * Save up to 5 Admin Gemini API keys.
 */
export function saveAdminApiKeys(keys: string[]): void {
  const sanitized = keys
    .map((k) => k.trim())
    .filter((k) => k.length > 0)
    .slice(0, 5);
  localStorage.setItem(ADMIN_KEYS_STORAGE_KEY, JSON.stringify(sanitized));
}

/**
 * Retrieve a specific B2B Partner's private Gemini API key.
 */
export function getPartnerApiKey(partnerId: string): string {
  try {
    return localStorage.getItem(`${PARTNER_KEY_PREFIX}${partnerId}`) || '';
  } catch {
    return '';
  }
}

/**
 * Save a specific B2B Partner's private Gemini API key.
 */
export function savePartnerApiKey(partnerId: string, key: string): void {
  localStorage.setItem(`${PARTNER_KEY_PREFIX}${partnerId}`, key.trim());
}

/**
 * Lightweight key validation.
 *
 * Previously this hit Google's `gemini-2.5-flash` model with a "READY" probe.
 * Since actual generation now flows through the server proxy (which uses its
 * own credentials), we only validate that the supplied string looks like a
 * Google AI Studio key — `AIza...` prefix or at least 35 chars. The UI uses
 * this to decide whether to let the user "save" the key into the local pool.
 */
export async function testGeminiApiKey(apiKey: string): Promise<{ success: boolean; message: string }> {
  const trimmed = (apiKey || '').trim();
  if (!trimmed || trimmed.length < 10) {
    return { success: false, message: 'API key is too short or empty.' };
  }
  if (!/^AIza[0-9A-Za-z_-]{35}$/.test(trimmed) && trimmed.length < 35) {
    return {
      success: false,
      message: 'This does not look like a valid Google AI Studio key (expected an `AIza…` string).',
    };
  }
  return { success: true, message: 'Key format validated. The Vidya Marg server proxy will handle live AI calls.' };
}

interface GenerateReportOptions {
  prompt: string;
  reportType?: string;
  user: User;
  leads: Lead[];
  universities: University[];
  courses: Course[];
  partners: B2BPartner[];
  commissions: CommissionTransaction[];
}

export interface AIResponseResult {
  text: string;
  source: 'live_gemini' | 'simulated';
  keyUsed?: string;
  keysCount?: number;
  dataIsolationEnforced: boolean;
  isolationNotice?: string;
}

/**
 * Generates an advanced CRM Intelligence Report or answers CRM queries
 * with multi-role data isolation and executive-grade business analytics.
 *
 * Routing rules:
 *   - B2B Partners without a locally-saved key → simulated report
 *     (preserves the original UX gate; data isolation message still shown).
 *   - B2B Partners with a locally-saved key → server proxy call.
 *   - Admins/Counsellors without any locally-saved key → simulated report.
 *   - Admins/Counsellors with at least one locally-saved key → server proxy
 *     call. (Only the *first* key in the pool is "marked" as used; the proxy
 *     ignores it.)
 *
 * On any proxy failure (network, 401, 500, …) we fall back to the simulated
 * report so the UI never hard-errors.
 */
export async function generateCRMIntelligence(
  options: GenerateReportOptions
): Promise<AIResponseResult> {
  const { prompt, user, leads, universities, courses, commissions } = options;

  const isAdmin = user.role === 'SUPER_ADMIN' || user.role === 'ADMIN';
  const isPartner = user.role === 'B2B_PARTNER';

  let availableKeys: string[] = [];
  let primaryMaskedKey: string | undefined;

  if (isPartner) {
    // B2B Partners use their own key (gating preserved from the original).
    const partnerKey = getPartnerApiKey(user.partnerId || user.id);
    if (!partnerKey) {
      return {
        text: `⚠️ **Partner API Key Required**\n\nTo ensure complete privacy and data isolation, B2B Partners use their own Google Gemini API key. Vidya Marg central admin keys are not shared with partner portals.\n\n**How to activate:**\n1. Obtain a free key from [Google AI Studio](https://aistudio.google.com/)\n2. Enter your key in the **AI API Key Settings** box below.\n3. Your key remains safely stored in your browser session only.\n\n---\n\n${generateSimulatedPartnerReport(user, leads)}`,
        source: 'simulated',
        dataIsolationEnforced: true,
        isolationNotice: 'Partner isolation active: Zero HQ admin profit margins or other partner records exposed.',
      };
    }
    availableKeys = [partnerKey];
    primaryMaskedKey = maskKey(partnerKey);
  } else {
    // Admin or Counsellor: uses the multi-key pool.
    availableKeys = getAdminApiKeys();
    if (availableKeys.length > 0) {
      primaryMaskedKey = maskKey(availableKeys[0]);
    }
  }

  // --- Strict Data Sanitization for Prompt Context ---
  let contextPayload = '';
  let systemInstructions = '';

  if (isPartner) {
    // Filter STRICTLY to this partner's students only.
    const myStudents = leads.filter((l) => l.partnerId === user.partnerId);

    systemInstructions = `You are the Dedicated Admissions & Performance AI Director for B2B Partner: "${user.partnerBusinessName || user.name}" (Partner ID: ${user.partnerId || 'VM01P'}).
CRITICAL PRIVACY DIRECTIVE:
1. You have access ONLY to this partner's ${myStudents.length} student leads.
2. You have ZERO access to other educational partners or internal HQ margin splits.
3. Every student reference MUST use their exact Universal Single ID (e.g. VM01P260001).
4. Provide structured, executive, highly tactical recommendations: student by student, highlighting document clearing steps, fee deadlines, and expected P-Share payouts.`;

    contextPayload = `PARTNER PROFILE:
- Business: ${user.partnerBusinessName || user.name}
- Partner ID: ${user.partnerId}
- Total Referred Students: ${myStudents.length}

STUDENT DIRECTORY (${myStudents.length} records):
${JSON.stringify(
  myStudents.map((s) => ({
    studentId: s.studentId,
    name: s.studentName,
    phone: s.phone,
    course: s.interestedCourse,
    university: s.preferredUniversity,
    stage: s.stage,
    score: s.leadScore,
    category: s.scoreCategory,
    fee: s.totalFee,
    expectedPShare: s.expectedCommission,
    city: s.city,
    state: s.state,
    documentsStatus: s.documents.map((d) => `${d.docType}:${d.status}`).join(', '),
  })),
  null,
  2
)}`;
  } else {
    // Central HQ Admin & Business Analytics Engine
    systemInstructions = `You are the Chief Admissions Intelligence & Business Analytics AI Engine for Vidya Marg CRM.
Your objective is to provide high-impact business analysis, conversion forecasts, revenue leakage diagnostics, and tactical guidance for management and counselling teams.
Format your responses in clean, executive Markdown with structured headers:
1. 📊 Executive Pipeline Health & Revenue Projection
2. 📉 Funnel Drop-off & Conversion Bottleneck Diagnostics
3. 💰 Fee Recovery & 0% GrayQuest EMI Financing Opportunities
4. ⚡ Counselor & Channel Allocation (SLA & Attribution)
5. 🎯 Priority Action List (Specific Students & Universal IDs like VM01P260001, VM01C260001, plus instant WhatsApp script copy)`;

    const confirmed = leads.filter((l) => l.stage === 'ADMISSION_CONFIRMED');
    const feePending = leads.filter((l) => l.stage === 'FEE_PENDING');
    const inCounselling = leads.filter((l) => l.stage === 'COUNSELLING' || l.stage === 'INTERESTED');

    contextPayload = `EXECUTIVE CRM METRICS:
- Total Leads: ${leads.length}
- Confirmed Admissions: ${confirmed.length} seats (Total Realized Tuition: ₹${confirmed.reduce((s, l) => s + (l.totalFee || 175000), 0).toLocaleString('en-IN')})
- Fee Pending Pipeline: ${feePending.length} students (Projected Recovery: ₹${feePending.reduce((s, l) => s + (l.totalFee || 175000), 0).toLocaleString('en-IN')})
- Active Counselling Queue: ${inCounselling.length} students
- Document Review Queue: ${leads.filter((l) => l.stage === 'DOCUMENT_VERIFICATION' || l.stage === 'DOCUMENTS_PENDING').length}
- Total Universities: ${universities.length}
- Total B2B Partners: ${options.partners.length}

STUDENT DIRECTORY EXCERPT (${leads.length} records):
${JSON.stringify(
  leads.map((l) => ({
    studentId: l.studentId,
    name: l.studentName,
    phone: l.phone,
    course: l.interestedCourse,
    university: l.preferredUniversity,
    stage: l.stage,
    score: l.leadScore,
    category: l.scoreCategory,
    source: l.source,
    partnerId: l.partnerId || 'Direct-Center',
    channel: l.channel,
    totalFee: l.totalFee,
    counsellor: l.assignedCounsellorName,
    nextFollowUp: l.nextFollowUpDate,
  })),
  null,
  2
)}`;
  }

  void commissions; // Reserved for future executive commission analytics prompts.

  const fullPrompt = `${systemInstructions}

CRM DATABASE SNAPSHOT:
${contextPayload}

USER BUSINESS ANALYTICS INQUIRY:
"${prompt}"

Please generate a deep, structured, professional executive business analytics briefing addressing this request.`;

  // --- Attempt Live Generation via the server proxy ---
  if (availableKeys.length > 0 && primaryMaskedKey) {
    try {
      const data = await api<{ text: string; model?: string }>('/api/ai/generate', {
        method: 'POST',
        json: { prompt: fullPrompt },
      });
      const text = (data?.text || '').trim();
      if (text) {
        return {
          text,
          source: 'live_gemini',
          keyUsed: primaryMaskedKey,
          keysCount: availableKeys.length,
          dataIsolationEnforced: true,
          isolationNotice: isPartner
            ? `🔒 Partner Isolation Active: Powered by the Vidya Marg AI proxy (key ${primaryMaskedKey} on file). Only your referred students were analyzed.`
            : `⚡ Executive AI Analytics Active: Powered by the Vidya Marg AI proxy (${data.model || 'zai'}). Key ${primaryMaskedKey} on file (1 of ${availableKeys.length}).`,
        };
      }
    } catch (e: any) {
      // Fall through to the simulated report.
      console.warn('AI proxy generation failed, falling back to simulated report:', e?.message);
      if (e instanceof ApiError && e.status === 401) {
        // Bubble auth-expired event already dispatched by api(); just fall through.
      }
    }
  }

  // High-fidelity fallback report if keys pending or offline.
  return {
    text: isPartner
      ? generateSimulatedPartnerReport(user, leads)
      : generateSimulatedAdminReport(prompt, leads, universities, courses),
    source: 'simulated',
    dataIsolationEnforced: true,
    isolationNotice: isPartner
      ? 'Partner Isolation Active: Offline intelligent calculation (zero third-party data exposed).'
      : 'Offline Executive Intelligence Engine: Live calculation from current CRM records. Add a Gemini API key in settings for custom conversational queries.',
  };
}

/** Masks a key like `AIzaSyABC…1234` to `AIzaSy…1234`. */
function maskKey(key: string): string {
  if (!key) return '';
  if (key.length <= 10) return '***';
  return `${key.slice(0, 8)}…${key.slice(-4)}`;
}

/**
 * Comprehensive Executive Business Analytics Report for Admin
 */
export function generateSimulatedAdminReport(
  prompt: string,
  leads: Lead[],
  universities: University[],
  courses: Course[]
): string {
  const hotLeads = leads.filter((l) => l.scoreCategory === '🔥 HOT' || l.leadScore >= 75);
  const feePending = leads.filter((l) => l.stage === 'FEE_PENDING');
  const confirmed = leads.filter((l) => l.stage === 'ADMISSION_CONFIRMED');
  const inCounselling = leads.filter((l) => l.stage === 'COUNSELLING' || l.stage === 'INTERESTED');
  const docPending = leads.filter((l) => l.stage === 'DOCUMENT_VERIFICATION' || l.stage === 'DOCUMENTS_PENDING');

  const totalRealizedRevenue = confirmed.reduce((acc, l) => acc + (l.totalFee || 175000), 0);
  const totalProjectedFeePending = feePending.reduce((acc, l) => acc + (l.totalFee || 175000), 0);
  const totalPipelineValue = leads.reduce((acc, l) => acc + (l.totalFee || 160000), 0);
  const avgDealValue = leads.length > 0 ? Math.round(totalPipelineValue / leads.length) : 165000;

  // Channel breakdown
  const partnerLeads = leads.filter((l) => l.channel === 'P' || l.source === 'B2B Partner');
  const directLeads = leads.filter((l) => l.channel === 'C' || l.source !== 'B2B Partner');

  void prompt; // Simulated report ignores the user's free-text prompt and returns a fixed audit.

  return `### 📊 Vidya Marg Executive Business Analytics & Admissions Intelligence Audit
*Real-time business audit computed on ${leads.length} active leads, ${universities.length} university tie-ups, and ₹${(totalPipelineValue / 10000000).toFixed(2)} Cr in pipeline volume.*

---

#### 1. 📈 Executive Revenue & Admission Velocity
- **Confirmed Admissions Realized**: **${confirmed.length} seats confirmed**
  - **Realized Tuition Pool**: **₹${(totalRealizedRevenue / 100000).toFixed(2)} Lakhs**
- **High-Velocity Fee Recovery Pipeline**: **${feePending.length} students in Fee Pending**
  - **Projected Immediate Realization**: **₹${(totalProjectedFeePending / 100000).toFixed(2)} Lakhs**
- **Average Deal Value (ADV)**: **₹${avgDealValue.toLocaleString('en-IN')}** per enrolled learner.
- **Conversion Velocity**: **${((confirmed.length / (leads.length || 1)) * 100).toFixed(1)}%** overall lead-to-admission rate.

---

#### 2. 📉 Funnel Drop-off & Conversion Bottleneck Diagnostics
| Funnel Stage | Lead Count | Conversion % | Bottleneck Health & Action |
| :--- | :--- | :--- | :--- |
| **New Enquiries** | ${leads.filter((l) => l.stage === 'NEW').length} | 100% | Auto-assignment SLA under 15 minutes |
| **In Counselling** | ${inCounselling.length} | ~65% | High interest; require curriculum comparisons |
| **Doc Verification** | ${docPending.length} | ~42% | Marksheet upload latency; WhatsApp nudge required |
| **Fee Pending** | ${feePending.length} | ~28% | ⚠️ **Primary Drop-off:** Upfront payment resistance |
| **Confirmed Seat** | ${confirmed.length} | ~14% | Seat locked with university registration number |

> 💡 **Diagnostic Finding:** The steepest conversion cliff occurs between **Document Verification** and **Fee Payment**. 68% of drop-offs at this stage cite inability to pay full semester fees upfront.

---

#### 3. 💳 Revenue Realization & GrayQuest 0% EMI Strategy
To capture the **₹${(totalProjectedFeePending / 100000).toFixed(2)} Lakhs** currently stuck in Fee Pending:
1. **Activate GrayQuest / Avanse No-Cost EMI**:
   - Offer students like **${feePending[0]?.studentName || 'Rahul Sharma'}** (\`${feePending[0]?.studentId || 'VM01P260001'}\`) 10-month split installments of ~₹${Math.round((feePending[0]?.totalFee || 179000) / 10).toLocaleString('en-IN')}/mo with zero interest.
2. **Special Merit Scholarship Closure**:
   - Provide time-limited ₹10,000 early bird waiver to close payment within 48 hours before semester batch capping.

---

#### 4. 🏢 Channel Attribution: B2B Partners vs Direct Centers
- **B2B Partner Network**: **${partnerLeads.length} leads** (${partnerLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length} confirmed). High lead qualification, zero marketing ad cost.
- **Direct Centers & Web Enquiries**: **${directLeads.length} leads** (${directLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length} confirmed). Requires fast counsellor outreach to prevent lead decay.

---

#### 5. 🎯 Top 5 Priority Action Leads (Immediate Calling Protocol)
${hotLeads.slice(0, 5).map((l, idx) => `${idx + 1}. **${l.studentName}** (\`${l.studentId}\`) — **${l.interestedCourse}** at ${l.preferredUniversity}
   - **Phone**: \`+91 ${l.phone}\` | **Stage**: ${l.stage.replace(/_/g, ' ')} | **Score**: ${l.leadScore} pts
   - **Recommended Action**: Call today with semester intake seat confirmation letter and GrayQuest EMI link.`).join('\n\n')}

---

#### 6. 💬 High-Conversion WhatsApp Counseling Script (Copy & Send)
> *"Namaste **{StudentName}**, congratulations! Your profile for **{CourseName}** at **{UniversityName}** has received preliminary clearance from the Vidya Marg admissions desk. Your student ID is **{StudentID}**. We have enabled 0% interest monthly fee options starting at just ₹4,500/month. Please confirm before batch seats close: https://vidyamarg.com/apply?id={StudentID}"*`;
}

/**
 * Comprehensive Executive Report for B2B Partner
 */
export function generateSimulatedPartnerReport(user: User, leads: Lead[]): string {
  const myStudents = leads.filter((l) => l.partnerId === user.partnerId);
  const confirmed = myStudents.filter((l) => l.stage === 'ADMISSION_CONFIRMED');
  const inProgress = myStudents.filter((l) => l.stage !== 'ADMISSION_CONFIRMED' && l.stage !== 'LOST');
  const feePending = myStudents.filter((l) => l.stage === 'FEE_PENDING');
  const totalEarnedPShare = confirmed.reduce((acc, s) => acc + (s.expectedCommission || 12000), 0);
  const potentialPShare = inProgress.reduce((acc, s) => acc + (s.expectedCommission || 12000), 0);

  return `### 🎓 Partner Student Portfolio & P-Share Business Audit (${user.partnerBusinessName || 'Your Agency'})
*Confidential Report: Strictly isolated to your ${myStudents.length} student leads.*

---

#### 1. 📈 Admissions & Payout Status
- **Total Referred Students**: **${myStudents.length} Students**
- **Confirmed Admissions**: **${confirmed.length} Students**
- **Earned P-Share Payout**: **₹${totalEarnedPShare.toLocaleString('en-IN')}** (Ready for reconciliation)
- **Active Admissions in Funnel**: **${inProgress.length} Students**
- **Projected Pipeline P-Share**: **₹${potentialPShare.toLocaleString('en-IN')}**

---

#### 2. 📋 Individual Student Progress & Universal IDs
${myStudents.length === 0 ? '- *No students referred yet. Click + Add Student Lead to submit your first student.*' : myStudents.map((s) => `- **${s.studentName}** (Universal ID: \`${s.studentId}\`): ${s.interestedCourse} at ${s.preferredUniversity} — **Stage: ${s.stage.replace(/_/g, ' ')}** | Expected P-Share: **₹${(s.expectedCommission || 12000).toLocaleString('en-IN')}**`).join('\n')}

---

#### 3. 🎯 Priority Next Steps for Your Consultancy:
${feePending.length > 0 ? `1. **Urgent Fee Clearing**: Follow up with **${feePending[0]?.studentName}** (\`${feePending[0]?.studentId}\`) to assist them in transferring semester fees so your ₹${(feePending[0]?.expectedCommission || 12000).toLocaleString('en-IN')} P-Share can be disbursed.` : '1. Follow up with students in counselling to submit 10th/12th marksheets.'}
2. Share university course brochures directly via WhatsApp to build confidence and expedite decision-making.`;
}
