/** CRM UI expects local 10-digit phones (it prefixes +91 everywhere). */
export function toLocalPhone10(raw: any): string {
  const d = String(raw ?? '').replace(/\D/g, '');
  if (d.length >= 10) return d.slice(-10);
  return d;
}

/** Collapse "Rahul Kumar Rahul Kumar" → "Rahul Kumar"; trim junk Meta names lightly. */
export function cleanStudentName(raw: any): string {
  let name = String(raw ?? '')
    .replace(/[\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!name) return '';
  // repeated half: "X X" where both halves equal
  const parts = name.split(' ');
  if (parts.length >= 4 && parts.length % 2 === 0) {
    const mid = parts.length / 2;
    const a = parts.slice(0, mid).join(' ');
    const b = parts.slice(mid).join(' ');
    if (a.toLowerCase() === b.toLowerCase()) name = a;
  }
  return name;
}

/**
 * Deduplicate WhatsApp history for UI:
 * - unique by id
 * - drop WA-optimistic-* when a real message with same text exists nearby
 * - drop near-identical counsellor bubbles (same text within a few seconds)
 */
export function dedupeWhatsAppHistory<T extends Record<string, any>>(hist: T[] | null | undefined): T[] {
  if (!Array.isArray(hist) || hist.length === 0) return [];
  const byId = new Map<string, T>();
  for (const m of hist) {
    if (!m || typeof m !== 'object') continue;
    const id = String((m as any).id || '');
    if (!id) continue;
    byId.set(id, m);
  }
  const list = Array.from(byId.values()).sort(
    (a, b) => Number((a as any).ts || 0) - Number((b as any).ts || 0),
  );
  const real = list.filter((m) => !String((m as any).id || '').startsWith('WA-optimistic-'));
  const optimistic = list.filter((m) => String((m as any).id || '').startsWith('WA-optimistic-'));
  const keptOptimistic = optimistic.filter((o) => {
    const oText = String((o as any).message || '').trim();
    const oTs = Number((o as any).ts || 0);
    return !real.some((r) => {
      const rText = String((r as any).message || '').trim();
      const rTs = Number((r as any).ts || 0);
      return rText === oText && Math.abs(rTs - oTs) < 60000;
    });
  });
  const merged = [...real, ...keptOptimistic].sort(
    (a, b) => Number((a as any).ts || 0) - Number((b as any).ts || 0),
  );
  const out: T[] = [];
  for (const m of merged) {
    const text = String((m as any).message || '').trim();
    const ts = Number((m as any).ts || 0);
    const sender = String((m as any).sender || '');
    const dup = out.find((prev) => {
      if (String((prev as any).sender || '') !== sender) return false;
      if (String((prev as any).message || '').trim() !== text) return false;
      return Math.abs(Number((prev as any).ts || 0) - ts) < 8000;
    });
    if (dup) continue;
    out.push(m);
  }
  return out;
}

/**
 * Ensures CRM lead objects always have the arrays/scalars the UI expects.
 * Incomplete leads (e.g. manually/webhook-created) otherwise crash on `.filter`/`.map`.
 */
export function normalizeLead<T extends Record<string, any>>(lead: T | null | undefined): T | null | undefined {
  if (!lead || typeof lead !== 'object') return lead;
  const phone = toLocalPhone10(lead.phone) || String(lead.phone || '');
  const whatsapp = toLocalPhone10(lead.whatsapp) || phone;
  return {
    ...lead,
    studentName: cleanStudentName(lead.studentName) || String(lead.studentName || ''),
    phone,
    whatsapp,
    email: lead.email || '',
    studentId: lead.studentId || lead.id || '',
    interestedCourse: lead.interestedCourse || '',
    preferredUniversity: lead.preferredUniversity || '',
    stage: lead.stage || 'NEW',
    totalFee: typeof lead.totalFee === 'number' && Number.isFinite(lead.totalFee) ? lead.totalFee : 0,
    expectedCommission:
      typeof lead.expectedCommission === 'number' && Number.isFinite(lead.expectedCommission)
        ? lead.expectedCommission
        : 0,
    documents: Array.isArray(lead.documents) ? lead.documents : [],
    whatsappHistory: dedupeWhatsAppHistory(lead.whatsappHistory),
    activities: Array.isArray(lead.activities) ? lead.activities : [],
    callLogs: Array.isArray(lead.callLogs) ? lead.callLogs : [],
    emails: Array.isArray(lead.emails) ? lead.emails : [],
    notes: Array.isArray(lead.notes) ? lead.notes : [],
    payments: Array.isArray(lead.payments) ? lead.payments : [],
  };
}

export function normalizeLeads<T extends Record<string, any>>(leads: T[] | null | undefined): T[] {
  if (!Array.isArray(leads)) return [];
  return leads.map((l) => normalizeLead(l) as T);
}
