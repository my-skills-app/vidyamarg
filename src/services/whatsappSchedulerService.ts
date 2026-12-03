import {
  WhatsAppCampaign,
  CampaignRecipient,
  WhatsAppAttachmentItem,
  WhatsAppTemplate,
  OptOutContact,
  WhatsAppSchedulerSettings,
  CampaignAuditLogEntry,
  RecipientStatus,
  CampaignStatus,
} from '../types/whatsappScheduler';
import { Lead, User } from '../types/crm';

const STORAGE_KEY_CAMPAIGNS = 'vm_wa_scheduler_campaigns';
const STORAGE_KEY_TEMPLATES = 'vm_wa_scheduler_templates';
const STORAGE_KEY_MEDIA = 'vm_wa_scheduler_media';
const STORAGE_KEY_SETTINGS = 'vm_wa_scheduler_settings';
const STORAGE_KEY_OPTOUTS = 'vm_wa_scheduler_optouts';

export const DEFAULT_WHATSAPP_SETTINGS: WhatsAppSchedulerSettings = {
  defaultCountryCode: '+91',
  defaultTimezone: 'Asia/Kolkata',
  allowedSendingHoursStart: '09:00',
  allowedSendingHoursEnd: '20:00',
  dailyCampaignLimit: 250,
  dailySentCountToday: 38,
  lastDailyResetDate: new Date().toISOString().split('T')[0],
  maxRetryCount: 3,
  maxFileSizeMB: 64,
  defaultMessageSignature: '— Admissions Team, Vidya Marg Education Desk\n🌐 https://vidyamarg.com | 📞 +91 9905086662',
  defaultOptOutWording: 'Reply STOP to opt out of Vidya Marg admissions notices.',
  operatorNotifications: true,
  sessionAvailabilityWarnings: true,
  cadenceThrottleSeconds: 4,
};

export const INITIAL_MEDIA_LIBRARY: WhatsAppAttachmentItem[] = [
  {
    id: 'med-01',
    type: 'pdf',
    name: 'VidyaMarg_Official_Prospectus_2026.pdf',
    filename: 'VidyaMarg_Official_Prospectus_2026.pdf',
    url: 'https://vidyamarg.com/brochures/VidyaMarg_Prospectus_2026.pdf',
    sizeBytes: 3450000,
    sizeFormatted: '3.45 MB',
    mimeType: 'application/pdf',
    caption: 'Official 2026 Academic Prospectus with UGC-DEB & NAAC A++ accreditation list',
    createdAt: '2026-10-10T10:00:00Z',
    usedInCampaignIds: ['camp-001'],
  },
  {
    id: 'med-02',
    type: 'photo',
    name: 'Zero_Cost_EMI_Financing_Infographic.png',
    filename: 'Zero_Cost_EMI_Financing_Infographic.png',
    url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop',
    sizeBytes: 1250000,
    sizeFormatted: '1.25 MB',
    mimeType: 'image/png',
    caption: '0% No-Cost EMI Breakup via Avanse & GrayQuest (Starts at ₹3,800/month)',
    thumbnailUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=200&auto=format&fit=crop',
    createdAt: '2026-10-11T12:30:00Z',
    usedInCampaignIds: ['camp-001', 'camp-002'],
  },
  {
    id: 'med-03',
    type: 'video',
    name: 'Online_LMS_Student_Portal_Walkthrough.mp4',
    filename: 'Online_LMS_Student_Portal_Walkthrough.mp4',
    url: 'https://vidyamarg.com/videos/LMS_Orientation_Walkthrough.mp4',
    sizeBytes: 14800000,
    sizeFormatted: '14.8 MB',
    mimeType: 'video/mp4',
    caption: 'Step-by-step video guide for attending live lectures, submitting assignments & e-library access',
    createdAt: '2026-10-09T14:15:00Z',
    usedInCampaignIds: ['camp-003'],
  },
  {
    id: 'med-04',
    type: 'doc',
    name: 'Mandatory_Documents_Checklist_Guide.docx',
    filename: 'Mandatory_Documents_Checklist_Guide.docx',
    url: 'https://vidyamarg.com/docs/Document_Verification_Checklist.docx',
    sizeBytes: 850000,
    sizeFormatted: '850 KB',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    caption: 'Self-attested documentation specification sheet for university verification',
    createdAt: '2026-10-08T09:20:00Z',
  },
  {
    id: 'med-05',
    type: 'link',
    name: 'Instant Seat Locking & Payment Gateway',
    filename: 'https://vidyamarg.com/pay',
    url: 'https://vidyamarg.com/pay/instant-seat-lock',
    sizeBytes: 0,
    sizeFormatted: 'Link Asset',
    mimeType: 'text/uri-list',
    caption: 'Official Vidya Marg secure university fee portal (Razorpay / BillDesk / UPI)',
    createdAt: '2026-10-07T11:00:00Z',
    usedInCampaignIds: ['camp-001'],
  },
];

export const INITIAL_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: 'tpl-01',
    title: '1st Semester Fee Due & 0% EMI Setup Nudge',
    category: 'FEE_EMI',
    description: 'Personalized fee reminder with Avanse 0% paperless installment support',
    content: `Dear {{student_name}}, greetings from Vidya Marg! 🎓\n\nYour application for {{course_name}} at {{university_name}} has been cleared by the academic committee.\n\n💳 0% No-Cost EMI has been activated for your profile (Starts at ₹3,800/month via Avanse & GrayQuest).\n\nOfficial University Payment Gateway:\n{{website}}/pay\n\nFor any help with paperless EMI documentation, feel free to reply directly to this chat.\n\nAssigned Academic Counselor:\n{{counsellor_name}}`,
    suggestedVariables: ['student_name', 'course_name', 'university_name', 'website', 'counsellor_name'],
    createdAt: '2026-10-05T08:00:00Z',
    updatedAt: '2026-10-12T09:00:00Z',
    createdBy: 'System Master',
    isSystem: true,
  },
  {
    id: 'tpl-02',
    title: 'Urgent Marksheets & Aadhaar Verification Request',
    category: 'DOCUMENT_VERIFICATION',
    description: 'Document submission follow-up with photo requirements',
    content: `Namaste {{student_name}} ji! 🙏\n\nThis is a quick update regarding your provisional enrollment for {{course_name}} at {{university_name}}.\n\nOur verification desk requires clear photos/scans of the following documents to lock your seat:\n1. 10th & 12th Marksheets\n2. Graduation Marksheet (if applicable)\n3. Aadhaar Card (Front & Back)\n\nYou can reply and attach the photos directly on this WhatsApp chat. Counselor {{counsellor_name}} is standing by to verify within 2 hours.`,
    suggestedVariables: ['student_name', 'course_name', 'university_name', 'counsellor_name'],
    createdAt: '2026-10-06T10:00:00Z',
    updatedAt: '2026-10-10T11:00:00Z',
    createdBy: 'System Master',
    isSystem: true,
  },
  {
    id: 'tpl-03',
    title: 'Welcome & Academic Orientation Delivery',
    category: 'WELCOME_ORIENTATION',
    description: 'Welcome notice once admission PRN is issued',
    content: `Hearty Congratulations {{student_name}}! 🎓\n\nYour admission in {{course_name}} at {{university_name}} is officially confirmed with Permanent Registration Number (PRN).\n\nYour student portal credentials and induction webinar link have been dispatched. You can access student resources at {{website}}.\n\nWe wish you a rewarding academic journey!\nAcademic Support Desk, Vidya Marg`,
    suggestedVariables: ['student_name', 'course_name', 'university_name', 'website'],
    createdAt: '2026-10-07T14:00:00Z',
    updatedAt: '2026-10-11T16:00:00Z',
    createdBy: 'System Master',
    isSystem: true,
  },
  {
    id: 'tpl-04',
    title: 'Merit Scholarship Allocation Expiry Notice',
    category: 'ADMISSION_DEADLINE',
    description: 'Limited scholarship seats closing deadline urgency',
    content: `Hello {{student_name}}! ⚡\n\nImportant advisory regarding {{course_name}} at {{university_name}}: Only 3 merit scholarship fee waiver seats remain in the current semester cohort.\n\nPlease confirm with Counselor {{counsellor_name}} before 5:00 PM today if you wish to block your seat.\n\nPortal: {{website}}`,
    suggestedVariables: ['student_name', 'course_name', 'university_name', 'counsellor_name', 'website'],
    createdAt: '2026-10-08T09:00:00Z',
    updatedAt: '2026-10-12T10:00:00Z',
    createdBy: 'System Master',
    isSystem: true,
  },
];

export const INITIAL_OPTOUTS: OptOutContact[] = [
  {
    phone: '+919988776655',
    studentName: 'Vikrant Deshmukh',
    optedOutAt: '2026-10-02T11:20:00Z',
    reason: 'Enrolled in offline college already',
    source: 'SMS STOP reply',
  },
  {
    phone: '+919811223344',
    studentName: 'Deepak Joshi',
    optedOutAt: '2026-10-04T15:40:00Z',
    reason: 'Requested no WhatsApp broadcasts',
    source: 'Direct WhatsApp message',
  },
];

export const INITIAL_CAMPAIGNS: WhatsAppCampaign[] = [
  {
    id: 'camp-001',
    name: 'Fee Pending 0% No-Cost EMI Milestone Broadcast',
    description: 'Automated 1-by-1 WhatsApp outreach to students whose eligibility was approved with Avanse EMI option.',
    category: 'FEE_EMI',
    createdBy: 'Sanjeev Verma (Admin)',
    createdByRole: 'SUPER_ADMIN',
    createdAt: '2026-10-12T08:30:00Z',
    updatedAt: '2026-10-12T08:30:00Z',
    status: 'SCHEDULED',
    scheduleType: 'SCHEDULE_ONCE',
    scheduledDate: '2026-10-13',
    scheduledTime: '10:30',
    timezone: 'Asia/Kolkata',
    permittedSendingHoursStart: '09:00',
    permittedSendingHoursEnd: '20:00',
    cadenceSeconds: 4,
    messageMode: 'TEXT_WITH_ATTACHMENTS',
    templateText: `Dear {{student_name}}, greetings from Vidya Marg! 🎓\n\nYour application for {{course_name}} at {{university_name}} has been cleared by the academic committee.\n\n💳 0% No-Cost EMI has been activated for your profile (Starts at ₹3,800/month via Avanse & GrayQuest).\n\nOfficial University Payment Gateway:\n{{website}}/pay\n\nFor any help with paperless EMI documentation, feel free to reply directly to this chat.\n\nAssigned Counselor: {{counsellor_name}}`,
    attachments: [
      INITIAL_MEDIA_LIBRARY[0], // Prospectus PDF
      INITIAL_MEDIA_LIBRARY[1], // EMI graphic
      INITIAL_MEDIA_LIBRARY[4], // Pay link
    ],
    recipients: [
      {
        id: 'rec-001',
        campaignId: 'camp-001',
        studentId: 'VM01C260001',
        studentName: 'Rahul Sharma',
        phone: '+91 99050 86662',
        cleanDigits: '919905086662',
        maskedPhone: '+91 99050 •••62',
        courseName: 'Online MBA (Finance & Marketing)',
        universityName: 'Amity University Online',
        counsellorName: 'Priya Singh',
        source: 'Google Ads',
        status: 'READY_FOR_REVIEW',
        personalizedMessage: `Dear Rahul Sharma, greetings from Vidya Marg! 🎓\n\nYour application for Online MBA (Finance & Marketing) at Amity University Online has been cleared by the academic committee.\n\n💳 0% No-Cost EMI has been activated for your profile (Starts at ₹3,800/month via Avanse & GrayQuest).\n\nOfficial University Payment Gateway:\nhttps://vidyamarg.com/pay\n\nFor any help with paperless EMI documentation, feel free to reply directly to this chat.\n\nAssigned Counselor: Priya Singh`,
        attachmentCount: 3,
        retryCount: 0,
        idempotencyKey: 'camp-001_rec-001',
      },
      {
        id: 'rec-002',
        campaignId: 'camp-001',
        studentId: 'VM01C260002',
        studentName: 'Priya Patel',
        phone: '+91 98765 43210',
        cleanDigits: '919876543210',
        maskedPhone: '+91 98765 •••10',
        courseName: 'Online MCA (Cloud & DevOps)',
        universityName: 'Manipal University Online',
        counsellorName: 'Amit Kumar',
        source: 'Meta Ads',
        status: 'READY_FOR_REVIEW',
        personalizedMessage: `Dear Priya Patel, greetings from Vidya Marg! 🎓\n\nYour application for Online MCA (Cloud & DevOps) at Manipal University Online has been cleared by the academic committee.\n\n💳 0% No-Cost EMI has been activated for your profile (Starts at ₹3,800/month via Avanse & GrayQuest).\n\nOfficial University Payment Gateway:\nhttps://vidyamarg.com/pay\n\nFor any help with paperless EMI documentation, feel free to reply directly to this chat.\n\nAssigned Counselor: Amit Kumar`,
        attachmentCount: 3,
        retryCount: 0,
        idempotencyKey: 'camp-001_rec-002',
      },
      {
        id: 'rec-003',
        campaignId: 'camp-001',
        studentId: 'VM01C260003',
        studentName: 'Amit Kumar Verma',
        phone: '+91 94123 45678',
        cleanDigits: '919412345678',
        maskedPhone: '+91 94123 •••78',
        courseName: 'Online BBA (Digital Business)',
        universityName: 'Jain University Online',
        counsellorName: 'Priya Singh',
        source: 'vidyamarg.com',
        status: 'READY_FOR_REVIEW',
        personalizedMessage: `Dear Amit Kumar Verma, greetings from Vidya Marg! 🎓\n\nYour application for Online BBA (Digital Business) at Jain University Online has been cleared by the academic committee.\n\n💳 0% No-Cost EMI has been activated for your profile (Starts at ₹3,800/month via Avanse & GrayQuest).\n\nOfficial University Payment Gateway:\nhttps://vidyamarg.com/pay\n\nFor any help with paperless EMI documentation, feel free to reply directly to this chat.\n\nAssigned Counselor: Priya Singh`,
        attachmentCount: 3,
        retryCount: 0,
        idempotencyKey: 'camp-001_rec-003',
      },
    ],
    stats: {
      total: 3,
      queued: 3,
      readyForReview: 3,
      openedInWhatsApp: 0,
      sendAttempted: 0,
      confirmedSent: 0,
      failed: 0,
      skipped: 0,
      cancelled: 0,
      optedOut: 0,
    },
    auditLogs: [
      {
        id: 'aud-001',
        campaignId: 'camp-001',
        timestamp: '2026-10-12T08:30:00Z',
        operatorName: 'Sanjeev Verma',
        operatorRole: 'SUPER_ADMIN',
        action: 'CREATED',
        details: 'Campaign created with 3 verified students and 3 media attachments.',
      },
      {
        id: 'aud-002',
        campaignId: 'camp-001',
        timestamp: '2026-10-12T08:32:00Z',
        operatorName: 'Sanjeev Verma',
        operatorRole: 'SUPER_ADMIN',
        action: 'SCHEDULED',
        details: 'Scheduled for 13 Oct 2026 at 10:30 AM IST (Safe throttle 4s).',
      },
    ],
  },
  {
    id: 'camp-002',
    name: 'Jan 2026 Batch Orientation & LMS Induction',
    description: 'Welcome notice and video orientation for verified admissions',
    category: 'WELCOME_ORIENTATION',
    createdBy: 'Ananya Roy (Operations Manager)',
    createdByRole: 'SUPER_ADMIN',
    createdAt: '2026-10-11T14:00:00Z',
    updatedAt: '2026-10-11T17:30:00Z',
    status: 'SENT',
    scheduleType: 'SEND_NOW',
    scheduledDate: '2026-10-11',
    scheduledTime: '16:00',
    timezone: 'Asia/Kolkata',
    permittedSendingHoursStart: '09:00',
    permittedSendingHoursEnd: '20:00',
    cadenceSeconds: 5,
    messageMode: 'TEXT_WITH_ATTACHMENTS',
    templateText: `Hearty Congratulations {{student_name}}! 🎓\n\nYour admission in {{course_name}} at {{university_name}} is officially confirmed.\n\nOrientation video & LMS login credentials have been linked below. For questions, reach Counselor {{counsellor_name}} at {{website}}.`,
    attachments: [INITIAL_MEDIA_LIBRARY[2]], // LMS Video
    recipients: [
      {
        id: 'rec-201',
        campaignId: 'camp-002',
        studentId: 'VM01C260010',
        studentName: 'Aarav Patel',
        phone: '+91 98765 00001',
        cleanDigits: '919876500001',
        maskedPhone: '+91 98765 •••01',
        courseName: 'Online MBA',
        universityName: 'Amity University Online',
        counsellorName: 'Priya Singh',
        source: 'Google Ads',
        status: 'CONFIRMED_SENT',
        lastAttemptAt: '2026-10-11T16:05:00Z',
        confirmedSentAt: '2026-10-11T16:05:22Z',
        personalizedMessage: 'Hearty Congratulations Aarav Patel! 🎓...',
        attachmentCount: 1,
        retryCount: 0,
        idempotencyKey: 'camp-002_rec-201',
      },
      {
        id: 'rec-202',
        campaignId: 'camp-002',
        studentId: 'VM01C260011',
        studentName: 'Sneha Kumari',
        phone: '+91 98765 00002',
        cleanDigits: '919876500002',
        maskedPhone: '+91 98765 •••02',
        courseName: 'Online MCA',
        universityName: 'Chandigarh University Online',
        counsellorName: 'Amit Kumar',
        source: 'Website',
        status: 'CONFIRMED_SENT',
        lastAttemptAt: '2026-10-11T16:06:00Z',
        confirmedSentAt: '2026-10-11T16:06:18Z',
        personalizedMessage: 'Hearty Congratulations Sneha Kumari! 🎓...',
        attachmentCount: 1,
        retryCount: 0,
        idempotencyKey: 'camp-002_rec-202',
      },
    ],
    stats: {
      total: 2,
      queued: 0,
      readyForReview: 0,
      openedInWhatsApp: 2,
      sendAttempted: 2,
      confirmedSent: 2,
      failed: 0,
      skipped: 0,
      cancelled: 0,
      optedOut: 0,
    },
    auditLogs: [
      {
        id: 'aud-201',
        campaignId: 'camp-002',
        timestamp: '2026-10-11T16:06:30Z',
        operatorName: 'Ananya Roy',
        operatorRole: 'SUPER_ADMIN',
        action: 'CONFIRMED_SENT',
        details: 'All 2 recipients successfully confirmed sent via WhatsApp Web Desk operator review.',
      },
    ],
  },
];

// Helper: Normalize Phone Number to +91 and Digits
export function normalizeIndianPhoneNumber(rawPhone: string): {
  isValid: boolean;
  e164: string;
  cleanDigits: string;
  masked: string;
  error?: string;
} {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return { isValid: false, e164: '', cleanDigits: '', masked: '', error: 'Missing phone number' };
  }

  const digits = rawPhone.replace(/\D/g, '');

  let tenDigit = '';
  if (digits.length === 10) {
    tenDigit = digits;
  } else if (digits.length === 11 && digits.startsWith('0')) {
    tenDigit = digits.slice(1);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    tenDigit = digits.slice(2);
  } else {
    return {
      isValid: false,
      e164: rawPhone,
      cleanDigits: digits,
      masked: rawPhone,
      error: `Invalid phone length (${digits.length} digits). Expecting 10-digit Indian number.`,
    };
  }

  // Validate Indian mobile starting digit (6, 7, 8, 9)
  if (!/^[6-9]/.test(tenDigit)) {
    return {
      isValid: false,
      e164: `+91 ${tenDigit}`,
      cleanDigits: `91${tenDigit}`,
      masked: `+91 ${tenDigit}`,
      error: `Indian mobile must begin with 6, 7, 8, or 9 (got ${tenDigit[0]})`,
    };
  }

  const cleanDigits = `91${tenDigit}`;
  const e164 = `+91 ${tenDigit.slice(0, 5)} ${tenDigit.slice(5)}`;
  const masked = `+91 ${tenDigit.slice(0, 5)} •••${tenDigit.slice(8)}`;

  return { isValid: true, e164, cleanDigits, masked };
}

// Helper: Personalize Message Template
export function interpolatePersonalizedTemplate(
  templateText: string,
  variables: {
    student_name?: string;
    phone?: string;
    course_name?: string;
    university_name?: string;
    counsellor_name?: string;
    website?: string;
  },
  signature?: string,
  optOutText?: string
): string {
  let result = templateText || '';

  const studentName = variables.student_name?.trim() || 'Student';
  const phone = variables.phone?.trim() || '';
  const courseName = variables.course_name?.trim() || 'your degree program';
  const universityName = variables.university_name?.trim() || 'Vidya Marg Partner University';
  const counsellorName = variables.counsellor_name?.trim() || 'Vidya Marg Admissions Counselor';
  const website = variables.website?.trim() || 'https://vidyamarg.com';

  // Support both {{var}} and {var} syntax safely
  result = result
    .replace(/\{\{student_name\}\}/gi, studentName)
    .replace(/\{student_name\}/gi, studentName)
    .replace(/\{\{phone\}\}/gi, phone)
    .replace(/\{phone\}/gi, phone)
    .replace(/\{\{course_name\}\}/gi, courseName)
    .replace(/\{course_name\}/gi, courseName)
    .replace(/\{\{course\}\}/gi, courseName)
    .replace(/\{course\}/gi, courseName)
    .replace(/\{\{university_name\}\}/gi, universityName)
    .replace(/\{university_name\}/gi, universityName)
    .replace(/\{\{university\}\}/gi, universityName)
    .replace(/\{university\}/gi, universityName)
    .replace(/\{\{counsellor_name\}\}/gi, counsellorName)
    .replace(/\{counsellor_name\}/gi, counsellorName)
    .replace(/\{\{website\}\}/gi, website)
    .replace(/\{website\}/gi, website);

  // Clean any remaining unresolved {{...}} with empty string fallback so no broken placeholders appear
  result = result.replace(/\{\{[^}]+\}\}/g, '').replace(/\{[^}]+\}/g, '');

  if (signature && signature.trim()) {
    result += `\n\n${signature.trim()}`;
  }

  if (optOutText && optOutText.trim()) {
    result += `\n\n_${optOutText.trim()}_`;
  }

  return result.trim();
}

// Helper: Generate Supported WhatsApp Web Link
export function generateWhatsAppWebUrl(cleanDigits: string, messageText: string): string {
  const encoded = encodeURIComponent(messageText);
  return `https://web.whatsapp.com/send?phone=${cleanDigits}&text=${encoded}`;
}

export function generateWhatsAppAppUrl(cleanDigits: string, messageText: string): string {
  const encoded = encodeURIComponent(messageText);
  return `https://api.whatsapp.com/send?phone=${cleanDigits}&text=${encoded}`;
}

// ============================================================================
// Service Class for WhatsApp Scheduler State & Persistence
// ============================================================================
class WhatsAppSchedulerService {
  private campaigns: WhatsAppCampaign[] = [];
  private templates: WhatsAppTemplate[] = [];
  private mediaLibrary: WhatsAppAttachmentItem[] = [];
  private settings: WhatsAppSchedulerSettings = DEFAULT_WHATSAPP_SETTINGS;
  private optOuts: OptOutContact[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const savedCampaigns = localStorage.getItem(STORAGE_KEY_CAMPAIGNS);
      this.campaigns = savedCampaigns ? JSON.parse(savedCampaigns) : INITIAL_CAMPAIGNS;

      const savedTemplates = localStorage.getItem(STORAGE_KEY_TEMPLATES);
      this.templates = savedTemplates ? JSON.parse(savedTemplates) : INITIAL_TEMPLATES;

      const savedMedia = localStorage.getItem(STORAGE_KEY_MEDIA);
      this.mediaLibrary = savedMedia ? JSON.parse(savedMedia) : INITIAL_MEDIA_LIBRARY;

      const savedSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
      this.settings = savedSettings ? { ...DEFAULT_WHATSAPP_SETTINGS, ...JSON.parse(savedSettings) } : DEFAULT_WHATSAPP_SETTINGS;

      const savedOptOuts = localStorage.getItem(STORAGE_KEY_OPTOUTS);
      this.optOuts = savedOptOuts ? JSON.parse(savedOptOuts) : INITIAL_OPTOUTS;
    } catch (e) {
      console.error('Error loading WhatsApp scheduler from localStorage:', e);
      this.campaigns = INITIAL_CAMPAIGNS;
      this.templates = INITIAL_TEMPLATES;
      this.mediaLibrary = INITIAL_MEDIA_LIBRARY;
      this.settings = DEFAULT_WHATSAPP_SETTINGS;
      this.optOuts = INITIAL_OPTOUTS;
    }
  }

  public saveCampaigns() {
    localStorage.setItem(STORAGE_KEY_CAMPAIGNS, JSON.stringify(this.campaigns));
  }

  public saveTemplates() {
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(this.templates));
  }

  public saveMedia() {
    localStorage.setItem(STORAGE_KEY_MEDIA, JSON.stringify(this.mediaLibrary));
  }

  public saveSettings() {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(this.settings));
  }

  public saveOptOuts() {
    localStorage.setItem(STORAGE_KEY_OPTOUTS, JSON.stringify(this.optOuts));
  }

  // --- Campaign Methods ---
  public getCampaigns(user?: User): WhatsAppCampaign[] {
    if (!user) return this.campaigns;
    if (user.role === 'B2B_PARTNER') {
      return this.campaigns.filter((c) => c.partnerId === user.partnerId || c.createdByRole === 'B2B_PARTNER');
    }
    return this.campaigns;
  }

  public getCampaignById(id: string): WhatsAppCampaign | undefined {
    return this.campaigns.find((c) => c.id === id);
  }

  public createCampaign(campaign: Omit<WhatsAppCampaign, 'id' | 'createdAt' | 'updatedAt' | 'stats' | 'auditLogs'> & { id?: string }): WhatsAppCampaign {
    const id = campaign.id || `camp-${Date.now()}`;
    const now = new Date().toISOString();

    const stats = {
      total: campaign.recipients.length,
      queued: campaign.recipients.filter((r) => r.status === 'PENDING' || r.status === 'SCHEDULED' || r.status === 'READY_FOR_REVIEW').length,
      readyForReview: campaign.recipients.filter((r) => r.status === 'READY_FOR_REVIEW').length,
      openedInWhatsApp: 0,
      sendAttempted: 0,
      confirmedSent: 0,
      failed: 0,
      skipped: 0,
      cancelled: 0,
      optedOut: campaign.recipients.filter((r) => r.status === 'OPTED_OUT').length,
    };

    const auditEntry: CampaignAuditLogEntry = {
      id: `aud-${Date.now()}`,
      campaignId: id,
      timestamp: now,
      operatorName: campaign.createdBy,
      operatorRole: campaign.createdByRole,
      action: 'CREATED',
      details: `Created campaign with ${campaign.recipients.length} recipients and ${campaign.attachments.length} attachments.`,
    };

    const newCampaign: WhatsAppCampaign = {
      ...campaign,
      id,
      createdAt: now,
      updatedAt: now,
      stats,
      auditLogs: [auditEntry],
    };

    this.campaigns.unshift(newCampaign);
    this.saveCampaigns();
    return newCampaign;
  }

  public updateCampaign(id: string, updates: Partial<WhatsAppCampaign>, operatorName = 'Operator', operatorRole: User['role'] = 'SUPER_ADMIN'): WhatsAppCampaign | undefined {
    const idx = this.campaigns.findIndex((c) => c.id === id);
    if (idx === -1) return undefined;

    const existing = this.campaigns[idx];
    const now = new Date().toISOString();

    const auditEntry: CampaignAuditLogEntry = {
      id: `aud-${Date.now()}`,
      campaignId: id,
      timestamp: now,
      operatorName,
      operatorRole,
      action: updates.status && updates.status !== existing.status ? (updates.status as any) : 'EDITED',
      details: updates.status && updates.status !== existing.status ? `Status changed to ${updates.status}` : 'Campaign parameters updated.',
    };

    const updated: WhatsAppCampaign = {
      ...existing,
      ...updates,
      updatedAt: now,
      auditLogs: [auditEntry, ...existing.auditLogs],
    };

    // Recalculate stats if recipients updated
    if (updates.recipients) {
      updated.stats = {
        total: updates.recipients.length,
        queued: updates.recipients.filter((r) => ['PENDING', 'SCHEDULED', 'READY_FOR_REVIEW'].includes(r.status)).length,
        readyForReview: updates.recipients.filter((r) => r.status === 'READY_FOR_REVIEW').length,
        openedInWhatsApp: updates.recipients.filter((r) => r.status === 'OPENED_IN_WHATSAPP').length,
        sendAttempted: updates.recipients.filter((r) => r.status === 'SEND_ATTEMPTED').length,
        confirmedSent: updates.recipients.filter((r) => ['CONFIRMED_SENT', 'DELIVERY_CONFIRMED'].includes(r.status)).length,
        failed: updates.recipients.filter((r) => r.status === 'FAILED').length,
        skipped: updates.recipients.filter((r) => r.status === 'SKIPPED').length,
        cancelled: updates.recipients.filter((r) => r.status === 'CANCELLED').length,
        optedOut: updates.recipients.filter((r) => r.status === 'OPTED_OUT').length,
      };
    }

    this.campaigns[idx] = updated;
    this.saveCampaigns();
    return updated;
  }

  public deleteCampaign(id: string): boolean {
    const before = this.campaigns.length;
    this.campaigns = this.campaigns.filter((c) => c.id !== id);
    const deleted = this.campaigns.length < before;
    if (deleted) this.saveCampaigns();
    return deleted;
  }

  // --- Recipient Status Actions (Non-API Operator Execution) ---
  public updateRecipientStatus(
    campaignId: string,
    recipientId: string,
    newStatus: RecipientStatus,
    operatorName = 'Operator',
    operatorRole: User['role'] = 'SUPER_ADMIN',
    extra?: { errorReason?: string; note?: string }
  ): WhatsAppCampaign | undefined {
    const campaign = this.campaigns.find((c) => c.id === campaignId);
    if (!campaign) return undefined;

    const now = new Date().toISOString();
    const updatedRecipients = campaign.recipients.map((r) => {
      if (r.id !== recipientId) return r;
      const updated: CampaignRecipient = {
        ...r,
        status: newStatus,
        lastAttemptAt: now,
      };
      if (newStatus === 'CONFIRMED_SENT' || newStatus === 'DELIVERY_CONFIRMED') {
        updated.confirmedSentAt = now;
      }
      if (extra?.errorReason) {
        updated.errorReason = extra.errorReason;
      }
      if (newStatus === 'SEND_ATTEMPTED') {
        updated.retryCount = (r.retryCount || 0) + 1;
      }
      return updated;
    });

    const targetRec = campaign.recipients.find((r) => r.id === recipientId);

    const auditEntry: CampaignAuditLogEntry = {
      id: `aud-${Date.now()}`,
      campaignId,
      timestamp: now,
      operatorName,
      operatorRole,
      action: newStatus as any,
      details: `${targetRec?.studentName || recipientId} status updated to ${newStatus}${extra?.note ? `: ${extra.note}` : ''}`,
      recipientStudentId: targetRec?.studentId,
    };

    // Check if campaign is finished
    const allFinished = updatedRecipients.every((r) =>
      ['CONFIRMED_SENT', 'DELIVERY_CONFIRMED', 'SKIPPED', 'CANCELLED', 'OPTED_OUT', 'FAILED'].includes(r.status)
    );

    const nextCampaignStatus: CampaignStatus = allFinished
      ? 'SENT'
      : campaign.status === 'PAUSED'
      ? 'PAUSED'
      : 'IN_PROGRESS';

    return this.updateCampaign(
      campaignId,
      {
        recipients: updatedRecipients,
        status: nextCampaignStatus,
        auditLogs: [auditEntry, ...campaign.auditLogs],
      },
      operatorName,
      operatorRole
    );
  }

  // --- Opt-Out / Suppression Methods ---
  public getOptOuts(): OptOutContact[] {
    return this.optOuts;
  }

  public isPhoneOptedOut(phone: string): boolean {
    const norm = normalizeIndianPhoneNumber(phone);
    if (!norm.isValid) return false;
    return this.optOuts.some((o) => {
      const oNorm = normalizeIndianPhoneNumber(o.phone);
      return oNorm.cleanDigits === norm.cleanDigits;
    });
  }

  public addOptOut(contact: OptOutContact) {
    if (!this.isPhoneOptedOut(contact.phone)) {
      this.optOuts.unshift(contact);
      this.saveOptOuts();
    }
  }

  public removeOptOut(phone: string) {
    const norm = normalizeIndianPhoneNumber(phone);
    this.optOuts = this.optOuts.filter((o) => {
      const oNorm = normalizeIndianPhoneNumber(o.phone);
      return oNorm.cleanDigits !== norm.cleanDigits;
    });
    this.saveOptOuts();
  }

  // --- Templates ---
  public getTemplates(): WhatsAppTemplate[] {
    return this.templates;
  }

  public addTemplate(tpl: Omit<WhatsAppTemplate, 'id' | 'createdAt' | 'updatedAt'>): WhatsAppTemplate {
    const id = `tpl-${Date.now()}`;
    const now = new Date().toISOString();
    const newTpl: WhatsAppTemplate = { ...tpl, id, createdAt: now, updatedAt: now };
    this.templates.unshift(newTpl);
    this.saveTemplates();
    return newTpl;
  }

  public updateTemplate(id: string, updates: Partial<WhatsAppTemplate>): WhatsAppTemplate | undefined {
    const idx = this.templates.findIndex((t) => t.id === id);
    if (idx === -1) return undefined;
    const updated: WhatsAppTemplate = { ...this.templates[idx], ...updates, updatedAt: new Date().toISOString() };
    this.templates[idx] = updated;
    this.saveTemplates();
    return updated;
  }

  public deleteTemplate(id: string): boolean {
    const before = this.templates.length;
    this.templates = this.templates.filter((t) => t.id !== id);
    const ok = this.templates.length < before;
    if (ok) this.saveTemplates();
    return ok;
  }

  // --- Media Library ---
  public getMediaLibrary(): WhatsAppAttachmentItem[] {
    return this.mediaLibrary;
  }

  public addMediaItem(item: Omit<WhatsAppAttachmentItem, 'id' | 'createdAt'>): WhatsAppAttachmentItem {
    const id = `med-${Date.now()}`;
    const newItem: WhatsAppAttachmentItem = {
      ...item,
      id,
      createdAt: new Date().toISOString(),
    };
    this.mediaLibrary.unshift(newItem);
    this.saveMedia();
    return newItem;
  }

  public deleteMediaItem(id: string): { success: boolean; reason?: string } {
    // Check if media is used by a scheduled campaign
    const usedCampaign = this.campaigns.find(
      (c) => ['SCHEDULED', 'IN_PROGRESS'].includes(c.status) && c.attachments.some((a) => a.id === id)
    );
    if (usedCampaign) {
      return {
        success: false,
        reason: `Cannot delete: File is currently attached to active/scheduled campaign "${usedCampaign.name}".`,
      };
    }
    this.mediaLibrary = this.mediaLibrary.filter((m) => m.id !== id);
    this.saveMedia();
    return { success: true };
  }

  // --- Settings ---
  public getSettings(): WhatsAppSchedulerSettings {
    return this.settings;
  }

  public updateSettings(newSettings: Partial<WhatsAppSchedulerSettings>): WhatsAppSchedulerSettings {
    this.settings = { ...this.settings, ...newSettings };
    this.saveSettings();
    return this.settings;
  }

  // --- Lead Converter: Maps CRM Leads to Campaign Recipients ---
  public mapLeadsToRecipients(
    leads: Lead[],
    campaignId: string,
    templateText: string,
    signature?: string,
    optOutWording?: string
  ): CampaignRecipient[] {
    return leads.map((l) => {
      const norm = normalizeIndianPhoneNumber(l.whatsapp || l.phone);
      const isOptedOut = this.isPhoneOptedOut(l.phone) || this.isPhoneOptedOut(l.whatsapp || '');

      const personalizedMessage = interpolatePersonalizedTemplate(
        templateText,
        {
          student_name: l.studentName,
          phone: norm.e164 || l.phone,
          course_name: l.interestedCourse,
          university_name: l.preferredUniversity,
          counsellor_name: l.assignedCounsellorName || 'Vidya Marg Academic Desk',
          website: 'https://vidyamarg.com',
        },
        signature,
        optOutWording
      );

      return {
        id: `rec-${l.id}-${Date.now().toString().slice(-4)}`,
        campaignId,
        studentId: l.studentId,
        leadId: l.id,
        studentName: l.studentName,
        phone: norm.e164 || l.phone,
        cleanDigits: norm.cleanDigits,
        maskedPhone: norm.masked || l.phone,
        courseName: l.interestedCourse,
        universityName: l.preferredUniversity,
        counsellorName: l.assignedCounsellorName || 'Admissions Counselor',
        source: l.source,
        partnerId: l.partnerId,
        partnerBusinessName: l.partnerName,
        status: isOptedOut ? 'OPTED_OUT' : 'READY_FOR_REVIEW',
        personalizedMessage,
        attachmentCount: 0,
        retryCount: 0,
        idempotencyKey: `${campaignId}_${l.id}`,
      };
    });
  }
}

export const whatsappSchedulerService = new WhatsAppSchedulerService();
