// CRM data layer for Vidya Marg.
//
// All business records (leads, universities, courses, partners, centers,
// commission rules, commission transactions, quick replies, WhatsApp
// campaigns/media/opt-outs) live in the `Record` table as JSON documents keyed
// by `(collection, id)`. This module owns the collection registry, the
// role-based permission model, the CRUD helpers, and the lead-specific logic
// (phone lookup, atomic mutation, scoring, webhook ingestion, WhatsApp
// ingestion).
//
// Adapted from the original MySQL/raw-SQL implementation
// (`upload/vidya-marg-crm-production.zip` → `server/crm.ts`) to Prisma + SQLite.
// The public function signatures are kept identical so the WhatsApp gateway,
// sync API, webhooks, email API and file API can consume them unchanged.

import crypto from 'crypto';
import { db } from './db';
import { nextSeq, nextRr, type AuthUser } from './auth';
import { generateStudentId, normalizeCenterId, normalizePartnerId } from '@/utils/studentIdGenerator';

/** Match legacy partner codes ("01", "PAT-1") with canonical "VM01P". */
function samePartnerId(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  return normalizePartnerId(a) === normalizePartnerId(b);
}

function partnerIdVariants(raw?: string | null): string[] {
  if (!raw) return ['__none__'];
  const norm = normalizePartnerId(raw);
  return Array.from(new Set([raw, norm]));
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------

export const COLLECTIONS = [
  'leads',
  'universities',
  'courses',
  'partners',
  'centers',
  'commission_rules',
  'commissions',
  'quick_replies',
  'wa_campaigns',
  'wa_media',
  'wa_optouts',
] as const;

export type Collection = (typeof COLLECTIONS)[number];

export const isCollection = (c: string): c is Collection =>
  (COLLECTIONS as readonly string[]).includes(c);

// Collections only admins may write to. Everyone else (counsellors, partners)
// is read-only on these.
const ADMIN_ONLY_WRITE: Collection[] = [
  'universities',
  'courses',
  'partners',
  'centers',
  'commission_rules',
  'commissions',
];

// Collections staff (admins + counsellors) may write to. Partners cannot write
// to any of these except their own leads (handled separately).
const STAFF_WRITE: Collection[] = [
  'leads',
  'quick_replies',
  'wa_campaigns',
  'wa_media',
  'wa_optouts',
];

// ---------------------------------------------------------------------------
// Permissions
// ---------------------------------------------------------------------------

export const isAdminRole = (u: AuthUser): boolean =>
  u.role === 'SUPER_ADMIN' || u.role === 'ADMIN';

export function canReadCollection(u: AuthUser, c: Collection): boolean {
  if (isAdminRole(u)) return true;
  if (u.role === 'COUNSELLOR') return true;
  // B2B partner: can read leads + reference data + their own partner/commission
  // rows. Cannot read quick_replies or the WhatsApp collections.
  return [
    'leads',
    'universities',
    'courses',
    'partners',
    'centers',
    'commission_rules',
    'commissions',
  ].includes(c);
}

/**
 * Returns a Prisma `where` fragment (wrapped in `{ where }`) that restricts
 * the given collection to what `user` is allowed to see. Callers spread
 * `f.where` into a larger `where` clause — see `app/api/sync/route.ts`.
 *
 * (The original MySQL edition returned `{ sql, params }`; the Prisma edition
 * returns `{ where }` so it can be composed with other Prisma filters.)
 */
export function readFilter(
  u: AuthUser,
  c: Collection,
): { where: Record<string, unknown> } {
  if (isAdminRole(u)) return { where: {} };

  if (u.role === 'COUNSELLOR') {
    if (c === 'leads') {
      // Counsellors see leads assigned to them + unassigned leads.
      return {
        where: {
          OR: [
            { assignedId: u.id },
            { assignedId: null },
            { assignedId: '' },
          ],
        },
      };
    }
    return { where: {} };
  }

  // B2B partner — include raw + normalized partnerId so legacy rows still load
  const variants = partnerIdVariants(u.partnerId);
  if (c === 'leads' || c === 'commissions') {
    return variants.length === 1
      ? { where: { partnerId: variants[0] } }
      : { where: { OR: variants.map((partnerId) => ({ partnerId })) } };
  }
  if (c === 'partners') {
    return variants.length === 1
      ? { where: { id: variants[0] } }
      : { where: { OR: variants.map((id) => ({ id })) } };
  }
  return { where: {} };
}

/**
 * Can this user create/modify the given (existing or incoming) record?
 * `existing` is the current record data (or null when creating). `incoming`
 * is the post-write data (for creates/updates) or the existing data (for
 * deletes).
 */
export function canWriteRecord(
  u: AuthUser,
  c: Collection,
  existing: any | null,
  incoming: any,
): { ok: boolean; reason?: string } {
  if (isAdminRole(u)) return { ok: true };
  if (ADMIN_ONLY_WRITE.includes(c)) return { ok: false, reason: 'Only administrators can change this data.' };
  if (!STAFF_WRITE.includes(c)) return { ok: false, reason: 'Not allowed.' };

  if (u.role === 'COUNSELLOR') {
    if (c !== 'leads') return { ok: true };
    if (existing) {
      const a = existing.assignedCounsellorId;
      if (a && a !== u.id) return { ok: false, reason: 'This lead is assigned to another counsellor.' };
    }
    const target = incoming?.assignedCounsellorId;
    if (target && target !== u.id && !existing) {
      return { ok: false, reason: 'Counsellors can only create leads for themselves.' };
    }
    return { ok: true };
  }

  // B2B partner: only own leads
  if (u.role === 'B2B_PARTNER') {
    if (c !== 'leads') return { ok: false, reason: 'Not allowed.' };
    const pid = u.partnerId;
    if (!pid) return { ok: false, reason: 'Partner account is not linked to a partner profile.' };
    if (existing && !samePartnerId(existing.partnerId, pid)) {
      return { ok: false, reason: 'Not your lead.' };
    }
    if (incoming?.partnerId && !samePartnerId(incoming.partnerId, pid)) {
      return { ok: false, reason: 'Partner mismatch.' };
    }
    return { ok: true };
  }
  return { ok: false, reason: 'Not allowed.' };
}

// ---------------------------------------------------------------------------
// Lead merge — server-side logs must never be lost when a browser pushes an
// older copy of the lead.
// ---------------------------------------------------------------------------

const waStatusRank: Record<string, number> = { pending: 1, failed: 1, sent: 2, delivered: 3, read: 4 };

/**
 * Unions `incoming` and `existing` arrays of `{ id }` objects by string id.
 * Entries from `incoming` win on id collisions (after optional `mergeFn`).
 * Entries only in `existing` are appended (`where: 'end'`) or prepended
 * (`where: 'start'`).
 */
function unionById(
  incoming: any[] | null | undefined,
  existing: any[] | null | undefined,
  where: 'start' | 'end',
  mergeFn?: (a: any, b: any) => any,
): any[] {
  const incomingArr = Array.isArray(incoming) ? incoming : [];
  const existingArr = Array.isArray(existing) ? existing : [];
  const map = new Map<string, any>();
  for (const x of incomingArr) if (x && x.id) map.set(String(x.id), x);
  const missing: any[] = [];
  for (const x of existingArr) {
    if (!x || !x.id) continue;
    const mine = map.get(String(x.id));
    if (!mine) missing.push(x);
    else if (mergeFn) map.set(String(x.id), mergeFn(mine, x));
  }
  const base = incomingArr.filter((x) => x && x.id).map((x) => map.get(String(x.id)));
  return where === 'start' ? [...missing, ...base] : [...base, ...missing];
}

export function mergeLead(incoming: any, existing: any | null): any {
  if (!existing) return incoming;
  return {
    ...incoming,
    whatsappHistory: unionById(
      incoming?.whatsappHistory,
      existing?.whatsappHistory,
      'end',
      (a, b) =>
        (waStatusRank[b.status] || 0) > (waStatusRank[a.status] || 0)
          ? { ...a, status: b.status }
          : a,
    ),
    activities: unionById(incoming?.activities, existing?.activities, 'start'),
    emails: unionById(incoming?.emails, existing?.emails, 'end'),
    callLogs: unionById(incoming?.callLogs, existing?.callLogs, 'end'),
    documents: Array.isArray(incoming?.documents)
      ? incoming.documents
      : Array.isArray(existing?.documents)
        ? existing.documents
        : [],
    notes: Array.isArray(incoming?.notes)
      ? incoming.notes
      : Array.isArray(existing?.notes)
        ? existing.notes
        : [],
    payments: Array.isArray(incoming?.payments)
      ? incoming.payments
      : Array.isArray(existing?.payments)
        ? existing.payments
        : [],
  };
}

// ---------------------------------------------------------------------------
// Record primitives
// ---------------------------------------------------------------------------

/** Returns the last 10 digits of any phone-like string (or '' if none). */
export function phone10(p: string | null | undefined): string {
  return String(p || '').replace(/\D/g, '').slice(-10);
}

/**
 * Extracts the columns we denormalise out of the JSON `data` so we can index
 * them in the Record table for fast filtering.
 */
function deriveCols(c: Collection, d: any) {
  if (c === 'leads') {
    return {
      assignedId: d.assignedCounsellorId || null,
      partnerId: d.partnerId || null,
      phone10: phone10(d.phone) || null,
      wa10: phone10(d.whatsapp) || null,
    };
  }
  if (c === 'commissions') {
    return { assignedId: null, partnerId: d.partnerId || null, phone10: null, wa10: null };
  }
  if (c === 'partners') {
    return { assignedId: null, partnerId: d.id || null, phone10: null, wa10: null };
  }
  return { assignedId: null, partnerId: null, phone10: null, wa10: null };
}

export async function getRecord(
  collection: Collection,
  id: string,
): Promise<any | null> {
  if (!id) return null;
  const row = await db.record.findUnique({
    where: { collection_id: { collection, id } },
  });
  if (!row || row.deleted) return null;
  return JSON.parse(row.data);
}

export async function upsertRecord(
  collection: Collection,
  id: string,
  data: any,
): Promise<{ data: any; seq: number }> {
  const seq = await nextSeq();
  const cols = deriveCols(collection, data);
  const json = JSON.stringify(data);
  const isMongo = String(process.env.DATABASE_URL || '').startsWith('mongodb');
  const row = await db.record.upsert({
    where: { collection_id: { collection, id } },
    create: {
      ...(isMongo ? { pk: `${collection}::${id}` } : {}),
      collection,
      id,
      data: json,
      seq: BigInt(seq),
      deleted: 0,
      assignedId: cols.assignedId,
      partnerId: cols.partnerId,
      phone10: cols.phone10,
      wa10: cols.wa10,
    },
    update: {
      data: json,
      seq: BigInt(seq),
      deleted: 0,
      assignedId: cols.assignedId,
      partnerId: cols.partnerId,
      phone10: cols.phone10,
      wa10: cols.wa10,
    },
  });
  return { data, seq: Number(row.seq) };
}

function chatKeysForPhone(raw: string | null | undefined): string[] {
  const d = String(raw || '').replace(/\D/g, '');
  if (!d) return [];
  const keys = new Set<string>([d]);
  if (d.length === 10) {
    keys.add('91' + d);
    keys.add('+91' + d);
  }
  if (d.length > 10 && d.startsWith('91')) {
    keys.add(d.slice(-10));
  }
  return [...keys];
}

/** Soft-deletes a record: sets `deleted=1`, clears `data` to `{}`, bumps seq.
 *  For leads, also removes CRM WhatsApp history for that phone (WhatsApp itself untouched). */
export async function deleteRecord(
  collection: Collection,
  id: string,
): Promise<number> {
  let phoneKeys: string[] = [];
  if (collection === 'leads') {
    const row = await db.record.findUnique({
      where: { collection_id: { collection, id } },
    });
    if (row) {
      phoneKeys = [
        ...chatKeysForPhone(row.phone10),
        ...chatKeysForPhone(row.wa10),
      ];
      try {
        const d = JSON.parse(row.data || '{}');
        phoneKeys.push(
          ...chatKeysForPhone(d.whatsapp),
          ...chatKeysForPhone(d.phone),
        );
      } catch {
        /* ignore */
      }
      phoneKeys = [...new Set(phoneKeys.filter(Boolean))];
    }
  }

  const seq = await nextSeq();
  await db.record.update({
    where: { collection_id: { collection, id } },
    data: { deleted: 1, seq: BigInt(seq), data: '{}' },
  });

  if (collection === 'leads' && phoneKeys.length) {
    const p10s = [...new Set(phoneKeys.map((k) => phone10(k)).filter((k) => k.length === 10))];
    for (const p10 of p10s) {
      const stillUsed = await db.record.count({
        where: {
          collection: 'leads',
          deleted: 0,
          OR: [{ phone10: p10 }, { wa10: p10 }],
        },
      });
      if (stillUsed > 0) continue;
      const keys = chatKeysForPhone(p10);
      await db.waMessage.deleteMany({
        where: { OR: [{ chatKey: { in: keys } }, { phone: { in: keys } }] },
      });
      await db.waChat.deleteMany({
        where: { OR: [{ chatKey: { in: keys } }, { phone: { in: keys } }] },
      });
    }
  }

  return seq;
}

export async function countRecords(collection: Collection): Promise<number> {
  return await db.record.count({
    where: { collection, deleted: 0 },
  });
}

// ---------------------------------------------------------------------------
// Server-side lead helpers (webhooks, WhatsApp, email)
// ---------------------------------------------------------------------------

/**
 * Finds the id of an existing (non-deleted) lead whose `phone10` or `wa10`
 * column matches the last 10 digits of `p`. When multiple leads match,
 * prefers assigned leads (so repeat enquiries route to the counsellor who
 * already owns the relationship), then the most recently updated.
 */
export async function findLeadIdByPhone(p: string): Promise<string | null> {
  const key = phone10(p);
  if (key.length < 10) return null;
  const rows = await db.record.findMany({
    where: { collection: 'leads', deleted: 0, OR: [{ phone10: key }, { wa10: key }] },
    orderBy: { seq: 'desc' },
    take: 20,
  });
  if (rows.length === 0) return null;
  rows.sort((a, b) => {
    const aAssigned = a.assignedId ? 1 : 0;
    const bAssigned = b.assignedId ? 1 : 0;
    if (aAssigned !== bAssigned) return bAssigned - aAssigned;
    return Number(b.seq) - Number(a.seq);
  });
  return rows[0].id;
}

/**
 * Atomically read-modify-write a lead inside a Prisma transaction. `fn`
 * receives the current lead object and returns either the next (mutated)
 * object or `null` (meaning "no change"). Returns the new lead, the existing
 * lead when `fn` returned null, or `null` if the lead was not found.
 */
export async function mutateLead(
  leadId: string,
  fn: (lead: any) => any | null,
): Promise<any | null> {
  // Allocate the sequence BEFORE opening the transaction. `nextSeq()` writes
  // through the global Prisma client; doing that inside an interactive SQLite
  // transaction opens a second connection that waits on this transaction's
  // lock, deadlocking until the 5s timeout expires.
  const seq = await nextSeq();
  return await db.$transaction(async (tx) => {
    const row = await tx.record.findUnique({
      where: { collection_id: { collection: 'leads', id: leadId } },
    });
    if (!row || row.deleted) return null;
    const lead = JSON.parse(row.data);
    const next = fn(lead);
    if (!next) return lead; // fn signalled "no change"
    const updated = { ...next, updatedAt: new Date().toISOString() };
    const cols = deriveCols('leads', updated);
    await tx.record.update({
      where: { collection_id: { collection: 'leads', id: leadId } },
      data: {
        data: JSON.stringify(updated),
        seq: BigInt(seq),
        deleted: 0,
        assignedId: cols.assignedId,
        partnerId: cols.partnerId,
        phone10: cols.phone10,
        wa10: cols.wa10,
      },
    });
    return updated;
  });
}

const fmtNow = () =>
  new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

/**
 * Computes a 0–100 lead score and a HOT/WARM/COLD/UNQUALIFIED category from
 * profile completeness. Used when creating leads so every lead has a
 * consistent score on day one.
 */
export function calculateLeadScore(lead: any): {
  score: number;
  category: string;
} {
  let score = 25;
  if (lead.interestedCourse && lead.interestedCourse !== 'To be confirmed') score += 20;
  if (lead.preferredUniversity && lead.preferredUniversity !== 'To be confirmed') score += 20;
  if (lead.budget && lead.budget !== 'Flexible') score += 15;
  if (lead.phone && String(lead.phone).replace(/\D/g, '').length >= 10) score += 10;
  if (lead.whatsapp) score += 10;
  if (lead.qualification) score += 10;
  const s = Math.min(100, score);
  return {
    score: s,
    category: s >= 75 ? '🔥 HOT' : s >= 50 ? '🟡 WARM' : '🔵 COLD',
  };
}

/** Round-robin among active counsellors. Returns null if none exist. */
async function pickCounsellor(): Promise<{ id: string; name: string } | null> {
  const rows = await db.user.findMany({
    where: { role: 'COUNSELLOR', status: 'Active' },
    orderBy: { createdAt: 'asc' },
  });
  if (rows.length === 0) return null;
  const n = await nextRr();
  const pick = rows[n % rows.length];
  let name = pick.id;
  try {
    const data = typeof pick.data === 'string' ? JSON.parse(pick.data || '{}') : (pick.data || {});
    name = data.name || pick.id;
  } catch { /* keep fallback */ }
  return { id: pick.id, name };
}

// ---------------------------------------------------------------------------
// createLeadIfNew — atomic create-or-update protected by a mutex chain
// ---------------------------------------------------------------------------

export interface NewLeadInput {
  studentName: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  source: string; // LeadSource
  interestedCourse?: string;
  preferredUniversity?: string;
  city?: string;
  state?: string;
  qualification?: string;
  /** Online | Regular | Distance (or free text) */
  mode?: string;
  /** Extra free-text from website forms */
  others?: string;
  utm?: Record<string, string>;
  note?: string;
  externalId?: string;
  provider?: string;
  firstWhatsApp?: { id: string; text: string; ts: number; fromMe: boolean };
}

// Serialises all createLeadIfNew calls within this process so that the
// "lookup by phone → create if missing" decision is atomic. Without this,
// two concurrent webhook deliveries for the same new phone could each miss
// the lookup and create duplicate leads.
let leadChain: Promise<unknown> = Promise.resolve();

/** Creates a lead, or returns the existing one if the phone is already in the CRM. */
export function createLeadIfNew(
  input: NewLeadInput,
): Promise<{ lead: any; created: boolean }> {
  const run = leadChain.then(() => doCreateLeadIfNew(input));
  // Keep the chain alive even if this run rejects, so a single failure
  // doesn't poison subsequent calls.
  leadChain = run.catch(() => undefined);
  return run;
}

async function doCreateLeadIfNew(
  input: NewLeadInput,
): Promise<{ lead: any; created: boolean }> {
  const key = phone10(input.phone);
  if (key.length < 10) throw new Error('A valid 10-digit phone number is required.');

  const existingId = await findLeadIdByPhone(input.phone);
  if (existingId) {
    const existing = await getRecord('leads', existingId);
    if (existing) {
      const now = fmtNow();
      const updated = {
        ...existing,
        updatedAt: new Date().toISOString(),
        activities: [
          {
            id: `ACT-${Date.now()}`,
            timestamp: now,
            type: 'status_change',
            title: `Repeat enquiry via ${input.source}`,
            description:
              [input.interestedCourse, input.preferredUniversity].filter(Boolean).join(' / ') ||
              'Student enquired again',
            performedBy: input.provider || input.source,
            role: 'System',
          },
          ...(existing.activities || []),
        ],
      };
      await upsertRecord('leads', existingId, updated);
      return { lead: updated, created: false };
    }
  }

  // No existing lead — create a fresh one.
  const centerRow = await db.record.findFirst({
    where: { collection: 'centers', deleted: 0 },
    orderBy: { seq: 'asc' },
  });
  const center = centerRow ? JSON.parse(centerRow.data) : { code: 'VM01C', name: 'Head Office' };
  const centerCode = normalizeCenterId(process.env.DEFAULT_CENTER_CODE || center.code || 'VM01C');
  const yy = String(new Date().getFullYear()).slice(-2);

  // Find every existing lead id that starts with this center+year prefix so
  // generateStudentId can produce a non-colliding sequence number.
  const prefix = `${centerCode}${yy}`;
  const existingIdsRows = await db.record.findMany({
    where: { collection: 'leads', id: { startsWith: prefix } },
    select: { id: true },
  });
  const studentId = generateStudentId({
    channel: 'C',
    centerNo: centerCode,
    existingIds: existingIdsRows.map((r) => r.id),
  });

  const counsellor = await pickCounsellor();
  const nowIso = new Date().toISOString();
  const now = fmtNow();
  // Store local 10-digit numbers — UI already prefixes +91 everywhere.
  const phone = phone10(input.phone);
  const waIn = phone10(input.whatsapp) || phone;
  const modeRaw = String(input.mode || '').trim().toLowerCase();
  const mode =
    modeRaw === 'regular'
      ? 'Regular'
      : modeRaw === 'distance'
        ? 'Distance'
        : modeRaw === 'online' || !modeRaw
          ? 'Online'
          : String(input.mode || 'Online').trim();

  const noteLines = [
    input.note || `Captured via ${input.provider || input.source}.`,
    input.others ? `Others: ${input.others}` : '',
  ].filter(Boolean);

  const base: any = {
    id: studentId,
    studentId,
    channel: 'C',
    centerCode,
    branchName: center.name,
    studentName: (input.studentName || '').trim() || `Lead ${phone}`,
    phone,
    whatsapp: waIn,
    email: input.email || '',
    state: input.state || '',
    district: '',
    city: input.city || '',
    qualification: input.qualification || '',
    passingYear: '',
    interestedCourse: input.interestedCourse || 'To be confirmed',
    preferredUniversity: input.preferredUniversity || 'To be confirmed',
    budget: '',
    mode,
    source: input.source,
    utm: input.utm,
    stage: 'NEW',
    assignedCounsellorId: counsellor?.id || '',
    assignedCounsellorName: counsellor?.name || '',
    createdAt: nowIso,
    updatedAt: nowIso,
    nextFollowUpDate: nowIso.split('T')[0],
    nextFollowUpTime: '12:00 PM',
    nextFollowUpType: input.source === 'WhatsApp' ? 'WhatsApp' : 'Call',
    totalFee: 0,
    expectedCommission: 0,
    notes: noteLines,
    activities: [
      {
        id: `ACT-${Date.now()}`,
        timestamp: now,
        type: input.source === 'WhatsApp' ? 'whatsapp' : 'status_change',
        title: `New lead from ${input.provider || input.source}`,
        description: input.note || 'Lead captured automatically',
        performedBy: input.provider || input.source,
        role: 'System',
      },
    ],
    callLogs: [],
    whatsappHistory: [],
    emails: [],
    documents: [],
    payments: [],
    customVariables: {
      ...(input.externalId ? { externalLeadId: input.externalId } : {}),
      ...(input.others ? { others: input.others } : {}),
      ...(input.mode ? { formMode: input.mode } : {}),
    },
  };
  const sc = calculateLeadScore(base);
  base.leadScore = sc.score;
  base.scoreCategory = sc.category;

  await upsertRecord('leads', studentId, base);
  return { lead: base, created: true };
}

// ---------------------------------------------------------------------------
// WhatsApp -> CRM (called by the gateway for every new / updated message)
// ---------------------------------------------------------------------------

export interface WaCrmMsg {
  id: string;
  phone: string;
  fromMe: boolean;
  text: string;
  ts: number;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  pushName?: string;
  by?: string; // CRM staff name for outbound
  senderNumber?: string;
}

const uiStatus = (s: WaCrmMsg['status']): WaCrmMsg['status'] =>
  s === 'read' ? 'read' : s === 'delivered' ? 'delivered' : s === 'failed' ? 'failed' : s === 'pending' ? 'pending' : 'sent';

/**
 * Writes a WhatsApp message into lead history. If no lead exists for the
 * phone number, one is auto-created (via `createLeadIfNew`) — but only for
 * incoming messages; we never fabricate a lead just because a counsellor
 * typed an unknown number into WhatsApp.
 *
 * This is the entry point the WhatsApp gateway (`src/lib/whatsapp-gateway.ts`)
 * calls for every incoming/outgoing message so the conversation shows up in
 * the CRM lead timeline.
 */
export async function ingestWhatsAppMessage(m: WaCrmMsg): Promise<void> {
  if (phone10(m.phone).length < 10) return; // unresolved privacy id
  let leadId = await findLeadIdByPhone(m.phone);

  if (!leadId) {
    if (m.fromMe) return; // never create leads from our own outbound to unknown numbers
    const { lead } = await createLeadIfNew({
      studentName: m.pushName || '',
      phone: m.phone,
      source: 'WhatsApp',
      provider: 'WhatsApp',
      note: 'Auto-created from an incoming WhatsApp message.',
    });
    leadId = lead.id;
  }

  const waId = `WA-${m.id}`;
  const msgTs = Number(m.ts) || Date.now();
  const when = new Date(msgTs).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  await mutateLead(leadId as string, (lead) => {
    const hist: any[] = lead.whatsappHistory || [];
    const at = hist.findIndex((h) => h.id === waId);
    const st = uiStatus(m.status);
    if (at !== -1) {
      // Existing entry — only update if the new status outranks the old one.
      if ((waStatusRank[st] || 0) <= (waStatusRank[hist[at].status] || 0)) return null;
      const copy = [...hist];
      copy[at] = { ...copy[at], status: st, ts: copy[at].ts || msgTs };
      return { ...lead, whatsappHistory: copy };
    }
    const entry: any = {
      id: waId,
      ts: msgTs,
      timestamp: when,
      sender: m.fromMe ? 'counsellor' : 'student',
      message: m.text,
      status: st,
    };
    if (m.fromMe) {
      entry.senderChannel = 'CENTRAL_OFFICIAL_DESK';
      entry.senderNumber = m.senderNumber;
    }
    return {
      ...lead,
      whatsappHistory: [...hist, entry],
      activities: [
        {
          id: `ACT-${m.id}`,
          timestamp: when,
          type: 'whatsapp',
          title: m.fromMe ? 'WhatsApp Message Sent' : 'WhatsApp Message Received from Student',
          description: m.text.length > 60 ? m.text.slice(0, 60) + '...' : m.text,
          performedBy: m.fromMe ? m.by || 'Team' : lead.studentName,
          role: m.fromMe ? 'Staff' : 'Student',
        },
        ...(lead.activities || []),
      ],
    };
  });
}
