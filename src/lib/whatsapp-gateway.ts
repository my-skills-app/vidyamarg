/**
 * Vidya Marg CRM - WhatsApp Gateway (Next.js / Prisma edition)
 *
 * Links to a normal WhatsApp / WhatsApp Business account as a "Linked Device"
 * via @whiskeysockets/baileys (no Meta Cloud API, no templates). Messages are
 * persisted in SQLite via Prisma (WaMessage / WaChat / WaStoreMeta) and mirrored
 * into the matching lead's WhatsApp history in the CRM.
 *
 * Designed to survive Next.js dev HMR reloads:
 *  - module-level state vars are restored from `data/wa_conn_state.json`
 *  - a `globalThis.__waStarted` singleton guards the auto-start so the Baileys
 *    socket is only spawned once per Node.js process
 *  - when no real session can be established the gateway transparently falls
 *    back to a DEMO mode so the UI keeps working.
 */
import fs from 'fs';
import path from 'path';
import QRCode from 'qrcode';
import { db } from './db';
import { ingestWhatsAppMessage, findLeadIdByPhone, mutateLead } from './crm';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export type WaState = 'IDLE' | 'CONNECTING' | 'QR' | 'CONNECTED' | 'LOGGED_OUT';
export type WaMsgStatus = 'pending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface WaMsg {
  seq: number; // monotonic per-row change counter (used by long-poll clients)
  id: string; // WhatsApp message id
  phone: string; // digits with country code, '' if only a LID is known
  chatKey: string; // phone or "lid:<id>"
  fromMe: boolean;
  text: string;
  kind: 'text' | 'image' | 'video' | 'audio' | 'document' | 'sticker' | 'contact' | 'location' | 'other';
  fileName?: string;
  ts: number; // ms epoch
  status: WaMsgStatus;
  pushName?: string;
  by?: string; // CRM staff name for outbound messages
  crm?: boolean; // already mirrored into the lead history
  edited?: boolean;
  deleted?: boolean;
}

export interface WaChat {
  chatKey: string;
  phone: string;
  name: string;
  lastTs: number;
  lastText: string;
}

export interface GatewayStatus {
  state: WaState;
  qr: string | null;
  pairingCode: string | null;
  me: { phone: string; name: string } | null;
  paired: boolean;
  lastError: string | null;
  connectedAt: number | null;
  sentToday: number;
  dailyLimit: number;
  engine: string;
  demoMode: boolean;
  today: string;
}

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const DATA_DIR = path.resolve(process.env.WA_DATA_DIR || path.join(process.cwd(), 'data'));
const AUTH_DIR = path.join(DATA_DIR, 'wa_auth');
const CONN_STATE_FILE = path.join(DATA_DIR, 'wa_conn_state.json');
const DAILY_LIMIT = Number(process.env.WA_DAILY_LIMIT || 300);
const SEND_GAP_MS = Number(process.env.WA_SEND_GAP_MS || 1000);

// ---------------------------------------------------------------------------
// Connection state (module-level; restored from disk after HMR)
// ---------------------------------------------------------------------------
let state: WaState = 'IDLE';
let lastQr: string | null = null;
let pairingCode: string | null = null;
let pairPhone: string | null = null;
let me: { phone: string; name: string } | null = null;
let lastError: string | null = null;
let connectedAt = 0;
let wantRun = false;
let starting = false;
let sock: any = null;
let attempts = 0;
let reconnectTimer: NodeJS.Timeout | null = null;
let realConnectivity = false;
let demoForced = false;
let lastQrTime = 0;
let qrTimer: NodeJS.Timeout | null = null;
let restored = false;

const WA_GLOBAL = globalThis as unknown as { __waStarted?: boolean };
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const hasSession = () => {
  try {
    return fs.existsSync(path.join(AUTH_DIR, 'creds.json'));
  } catch {
    return false;
  }
};

// ---------------------------------------------------------------------------
// Prisma helpers (counters live in WaStoreMeta so they survive restarts)
// ---------------------------------------------------------------------------
async function nextWaSeq(): Promise<number> {
  const m = await db.waStoreMeta.upsert({
    where: { k: 'seq' },
    update: { vv: { increment: 1 } },
    create: { k: 'seq', vv: 1 },
  });
  return Number(m.vv);
}

async function todayCount(): Promise<number> {
  const today = new Date().toISOString().slice(0, 10);
  const row = await db.waStoreMeta.findUnique({ where: { k: `daily_${today}` } });
  return row ? Number(row.vv) : 0;
}

async function bumpDaily(): Promise<number> {
  const today = new Date().toISOString().slice(0, 10);
  const m = await db.waStoreMeta.upsert({
    where: { k: `daily_${today}` },
    update: { vv: { increment: 1 } },
    create: { k: `daily_${today}`, vv: 1 },
  });
  return Number(m.vv);
}

// ---------------------------------------------------------------------------
// Persisted connection state (survives HMR + process restart)
// ---------------------------------------------------------------------------
interface ConnStateSnapshot {
  state?: WaState;
  me?: { phone: string; name: string } | null;
  connectedAt?: number;
  lastError?: string | null;
  demoForced?: boolean;
  savedAt?: number;
}

function persistConnState(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const snap: ConnStateSnapshot = {
      state,
      me,
      connectedAt,
      lastError,
      demoForced,
      savedAt: Date.now(),
    };
    const tmp = CONN_STATE_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(snap));
    fs.renameSync(tmp, CONN_STATE_FILE);
  } catch (e) {
    console.warn('[WA] persistConnState failed:', (e as Error).message);
  }
}

function readConnState(): ConnStateSnapshot | null {
  try {
    if (!fs.existsSync(CONN_STATE_FILE)) return null;
    return JSON.parse(fs.readFileSync(CONN_STATE_FILE, 'utf8')) as ConnStateSnapshot;
  } catch {
    return null;
  }
}

function clearConnState(): void {
  try {
    fs.rmSync(CONN_STATE_FILE, { force: true });
  } catch {
    /* ignore */
  }
}

// ---------------------------------------------------------------------------
// Row conversion
// ---------------------------------------------------------------------------
function rowToMsg(row: any): WaMsg {
  return {
    seq: Number(row.seq),
    id: row.id,
    phone: row.phone || '',
    chatKey: row.chatKey || '',
    fromMe: !!row.fromMe,
    text: row.text || '',
    kind: (row.kind as WaMsg['kind']) || 'text',
    fileName: row.fileName || undefined,
    ts: Number(row.ts),
    status: (row.status as WaMsgStatus) || 'pending',
    pushName: row.pushName || undefined,
    by: row.by || undefined,
    crm: !!row.crm,
    edited: !!row.edited,
    deleted: !!row.deleted,
  };
}

function rowToChat(row: any): WaChat {
  return {
    chatKey: row.chatKey,
    phone: row.phone || '',
    name: row.name || '',
    lastTs: Number(row.lastTs),
    lastText: row.lastText || '',
  };
}

// ---------------------------------------------------------------------------
// Message persistence
// ---------------------------------------------------------------------------
async function upsertMessage(input: Omit<WaMsg, 'seq' | 'crm' | 'edited' | 'deleted'> & Partial<Pick<WaMsg, 'crm' | 'edited' | 'deleted'>>): Promise<{ msg: WaMsg; created: boolean }> {
  const existing = await db.waMessage.findUnique({ where: { id: input.id } });
  if (existing) return { msg: rowToMsg(existing), created: false };

  const seq = await nextWaSeq();
  const row = await db.waMessage.create({
    data: {
      id: input.id,
      phone: input.phone,
      chatKey: input.chatKey,
      fromMe: input.fromMe ? 1 : 0,
      text: input.text,
      kind: input.kind || 'text',
      fileName: input.fileName || null,
      ts: BigInt(input.ts),
      status: input.status,
      pushName: input.pushName || null,
      by: input.by || null,
      crm: 0,
      edited: input.edited ? 1 : 0,
      deleted: input.deleted ? 1 : 0,
      seq: BigInt(seq),
    },
  });

  // Keep the WaChat row in sync (only bump lastTs if this message is newer).
  const existingChat = await db.waChat.findUnique({ where: { chatKey: input.chatKey } });
  const newName = !input.fromMe && input.pushName ? input.pushName : null;
  if (!existingChat) {
    const fallbackName = newName || (input.phone ? `+${input.phone}` : input.chatKey);
    await db.waChat.create({
      data: {
        chatKey: input.chatKey,
        phone: input.phone,
        name: fallbackName,
        lastTs: BigInt(input.ts),
        lastText: input.text.slice(0, 120),
      },
    });
  } else {
    const shouldUpdateLast = input.ts >= Number(existingChat.lastTs);
    await db.waChat.update({
      where: { chatKey: input.chatKey },
      data: {
        phone: input.phone || existingChat.phone,
        name: newName || existingChat.name,
        lastTs: shouldUpdateLast ? BigInt(input.ts) : existingChat.lastTs,
        lastText: shouldUpdateLast ? input.text.slice(0, 120) : existingChat.lastText,
      },
    });
  }

  const msg = rowToMsg(row);
  if (input.phone) notifyCrm(msg);
  return { msg, created: true };
}

async function touchStatus(id: string, status: WaMsgStatus): Promise<void> {
  const row = await db.waMessage.findUnique({ where: { id } });
  if (!row) return;
  const rank: Record<WaMsgStatus, number> = { failed: 0, pending: 1, sent: 2, delivered: 3, read: 4 };
  const current = (row.status as WaMsgStatus) || 'pending';
  if (rank[status] <= rank[current] && status !== 'failed') return;

  const seq = await nextWaSeq();
  await db.waMessage.update({ where: { id }, data: { status, seq: BigInt(seq) } });

  const msg = rowToMsg({ ...row, status, seq: BigInt(seq) });
  if (msg.phone) notifyCrm(msg);
}

// ---------------------------------------------------------------------------
// CRM sync (serialised so leads aren't updated concurrently)
// ---------------------------------------------------------------------------
let crmChain: Promise<unknown> = Promise.resolve();

function notifyCrm(msg: WaMsg): void {
  crmChain = crmChain
    .then(() =>
      ingestWhatsAppMessage({
        id: msg.id,
        phone: msg.phone,
        fromMe: msg.fromMe,
        text: msg.text,
        ts: msg.ts,
        status: msg.status,
        pushName: msg.pushName,
        by: msg.by,
        senderNumber: me ? `+${me.phone}` : undefined,
      })
    )
    .then(async () => {
      try {
        await db.waMessage.update({ where: { id: msg.id }, data: { crm: 1 } });
      } catch (e) {
        console.warn('[WA] crm flag update failed:', (e as Error).message);
      }
    })
    .catch((e) => console.error('[WA->CRM] ingest failed:', (e as Error).message));
}

async function backfillCrm(): Promise<void> {
  try {
    const pending = await db.waMessage.findMany({
      where: { crm: 0, phone: { not: '' } },
      orderBy: { ts: 'asc' },
      take: 500,
    });
    if (!pending.length) return;
    console.log(`[WA->CRM] re-syncing ${pending.length} messages`);
    for (const row of pending) notifyCrm(rowToMsg(row));
  } catch (e) {
    console.warn('[WA] backfillCrm failed:', (e as Error).message);
  }
}

// ---------------------------------------------------------------------------
// Public status
// ---------------------------------------------------------------------------
function publicStatus(sentToday: number): GatewayStatus {
  const today = new Date().toISOString().slice(0, 10);
  return {
    state,
    qr: state === 'QR' ? lastQr : null,
    pairingCode,
    me,
    paired: hasSession(),
    lastError,
    connectedAt: connectedAt || null,
    sentToday,
    dailyLimit: DAILY_LIMIT,
    engine: 'Baileys linked-device (non-API)',
    demoMode: demoForced,
    today,
  };
}

/** Restores persisted `me` (NOT realConnectivity) on first call after HMR, and returns the live status with sentToday. */
async function refreshStatusCounters(): Promise<GatewayStatus> {
  if (!restored) {
    restored = true;
    const cs = readConnState();
    if (cs) {
      if (cs.me && !me) me = cs.me;
      if (cs.connectedAt && !connectedAt) connectedAt = cs.connectedAt;
      if (cs.demoForced) demoForced = cs.demoForced;
      // NOTE: realConnectivity is intentionally NOT restored - a fresh socket must prove itself.
    }
  }
  let sentToday = 0;
  try {
    sentToday = await todayCount();
  } catch (e) {
    console.warn('[WA] todayCount failed:', (e as Error).message);
  }
  return publicStatus(sentToday);
}

// ---------------------------------------------------------------------------
// Phone helpers
// ---------------------------------------------------------------------------
export function normalizePhone(raw: string): string {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = '91' + d;
  return d;
}

// ---------------------------------------------------------------------------
// Baileys message helpers
// ---------------------------------------------------------------------------
function toNum(x: any): number {
  if (typeof x === 'number') return x;
  if (x && typeof x.toNumber === 'function') return x.toNumber();
  return Number(x) || 0;
}

function unwrap(m: any): any {
  let cur = m;
  for (let i = 0; i < 4 && cur; i++) {
    const inner =
      cur.ephemeralMessage?.message ||
      cur.viewOnceMessage?.message ||
      cur.viewOnceMessageV2?.message ||
      cur.viewOnceMessageV2Extension?.message ||
      cur.documentWithCaptionMessage?.message ||
      cur.editedMessage?.message;
    if (!inner) break;
    cur = inner;
  }
  return cur;
}

function extractContent(raw: any): { text: string; kind: WaMsg['kind']; fileName?: string } | null {
  const m = unwrap(raw);
  if (!m) return null;
  if (m.protocolMessage || m.senderKeyDistributionMessage || m.reactionMessage || m.pollUpdateMessage) return null;

  if (typeof m.conversation === 'string' && m.conversation) return { text: m.conversation, kind: 'text' };
  if (m.extendedTextMessage?.text) return { text: m.extendedTextMessage.text, kind: 'text' };
  if (m.buttonsResponseMessage?.selectedDisplayText) return { text: m.buttonsResponseMessage.selectedDisplayText, kind: 'text' };
  if (m.listResponseMessage?.title) return { text: m.listResponseMessage.title, kind: 'text' };
  if (m.templateButtonReplyMessage?.selectedDisplayText) return { text: m.templateButtonReplyMessage.selectedDisplayText, kind: 'text' };

  const cap = (c?: string) => (c ? `: ${c}` : '');
  if (m.imageMessage) return { text: `📷 Photo${cap(m.imageMessage.caption)}`, kind: 'image' };
  if (m.videoMessage) return { text: `🎬 Video${cap(m.videoMessage.caption)}`, kind: 'video' };
  if (m.audioMessage) return { text: m.audioMessage.ptt ? '🎤 Voice message' : '🎵 Audio', kind: 'audio' };
  if (m.documentMessage) {
    const fileName = m.documentMessage.fileName || 'Document';
    return { text: `📎 ${fileName}${cap(m.documentMessage.caption)}`, kind: 'document', fileName };
  }
  if (m.stickerMessage) return { text: '🙂 Sticker', kind: 'sticker' };
  if (m.contactMessage) return { text: `👤 Contact: ${m.contactMessage.displayName || ''}`.trim(), kind: 'contact' };
  if (m.locationMessage) return { text: '📍 Location', kind: 'location' };
  return null;
}

async function resolvePhone(s: any, key: any): Promise<string> {
  for (const j of [key?.remoteJid, key?.remoteJidAlt]) {
    if (typeof j === 'string' && j.endsWith('@s.whatsapp.net')) return j.split('@')[0].split(':')[0];
  }
  if (typeof key?.remoteJid === 'string' && key.remoteJid.endsWith('@lid')) {
    try {
      const pn = await s?.signalRepository?.lidMapping?.getPNForLID?.(key.remoteJid);
      if (pn) return String(pn).split('@')[0].split(':')[0];
    } catch {
      /* ignore */
    }
  }
  return '';
}

async function handleUpsert(s: any, messages: any[]): Promise<void> {
  for (const m of messages || []) {
    try {
      const jid: string = m?.key?.remoteJid || '';
      if (!m?.message || !jid) continue;
      if (jid === 'status@broadcast' || jid.endsWith('@g.us') || jid.endsWith('@broadcast') || jid.endsWith('@newsletter')) continue;

      const content = extractContent(m.message);
      if (!content) continue;

      const phone = await resolvePhone(s, m.key);
      const chatKey = phone || `lid:${jid.split('@')[0]}`;
      const fromMe = !!m.key.fromMe;
      const ts = toNum(m.messageTimestamp) * 1000 || Date.now();

      await upsertMessage({
        id: m.key.id,
        phone,
        chatKey,
        fromMe,
        text: content.text,
        kind: content.kind,
        fileName: content.fileName,
        ts,
        status: fromMe ? 'sent' : 'read',
        pushName: fromMe ? undefined : m.pushName || undefined,
      });
    } catch (e) {
      console.error('[WA] upsert parse error:', (e as Error).message);
    }
  }
}

function mapAck(n: number): WaMsgStatus | null {
  if (n === 2) return 'sent';
  if (n === 3) return 'delivered';
  if (n === 4 || n === 5) return 'read';
  if (n === 0) return 'failed';
  return null;
}

// ---------------------------------------------------------------------------
// Connection manager
// ---------------------------------------------------------------------------
async function startSocket(): Promise<void> {
  if (demoForced) return; // demo guard - never race a real socket while in demo
  if (starting || sock) return;
  starting = true;
  wantRun = true;
  lastError = null;
  try {
    const baileys: any = await import('@whiskeysockets/baileys');
    const makeWASocket = baileys.default || baileys.makeWASocket;
    const { useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } = baileys;
    const pino = ((await import('pino')) as any).default;

    fs.mkdirSync(AUTH_DIR, { recursive: true });
    const { state: auth, saveCreds } = await useMultiFileAuthState(AUTH_DIR);

    let version: number[] | undefined;
    try {
      version = (await fetchLatestBaileysVersion()).version;
    } catch {
      /* use library default */
    }

    state = 'CONNECTING';
    const s = makeWASocket({
      auth,
      version,
      logger: pino({ level: 'silent' }),
      browser: ['Vidya Marg CRM', 'Chrome', '122.0.0'],
      printQRInTerminal: false,
      syncFullHistory: false,
      markOnlineOnConnect: false,
      generateHighQualityLinkPreview: false,
    });
    sock = s;

    s.ev.on('creds.update', saveCreds);

    s.ev.on('connection.update', async (u: any) => {
      const { connection, lastDisconnect, qr } = u;
      try {
        if (qr) {
          lastQr = await QRCode.toDataURL(qr, { margin: 1, width: 320 });
          lastQrTime = Date.now();
          state = 'QR';
          persistConnState();

          if (pairPhone && !auth.creds.registered && !pairingCode) {
            try {
              pairingCode = await s.requestPairingCode(pairPhone);
            } catch (e) {
              lastError = `Pairing code failed: ${(e as Error).message}`;
            }
          }

          // 18s debounce: clear the QR if no fresh one arrives in time.
          if (qrTimer) clearTimeout(qrTimer);
          qrTimer = setTimeout(() => {
            qrTimer = null;
            if (Date.now() - lastQrTime >= 17900) lastQr = null;
          }, 18000);
        }
        if (connection === 'open') {
          state = 'CONNECTED';
          realConnectivity = true;
          lastQr = null;
          pairingCode = null;
          pairPhone = null;
          attempts = 0;
          connectedAt = Date.now();
          const id: string = s.user?.id || '';
          me = { phone: id.split('@')[0].split(':')[0], name: s.user?.name || s.user?.verifiedName || '' };
          persistConnState();
          console.log(`[WA] connected as +${me.phone}`);
          void backfillCrm();
        }
        if (connection === 'close') {
          const code = lastDisconnect?.error?.output?.statusCode;
          console.warn(`[WA] connection closed (code ${code ?? 'n/a'})`);
          try {
            s.ev.removeAllListeners('connection.update');
          } catch {
            /* ignore */
          }
          sock = null;
          realConnectivity = false;
          lastQr = null;

          if (code === DisconnectReason.loggedOut) {
            wipeAuth();
            state = 'LOGGED_OUT';
            me = null;
            wantRun = false;
            clearConnState();
            return;
          }

          state = 'CONNECTING';
          if (!wantRun) {
            state = 'IDLE';
            return;
          }

          // 440 / 415 / timeout / connectionLost are transient - reconnect quickly.
          const isTransient =
            code === 440 ||
            code === 415 ||
            code === DisconnectReason.timedOut ||
            code === DisconnectReason.connectionLost ||
            code === DisconnectReason.connectionReplaced;

          if (code === DisconnectReason.restartRequired) {
            if (reconnectTimer) clearTimeout(reconnectTimer);
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              void startSocket();
            }, 800);
            return;
          }

          if (isTransient) {
            if (reconnectTimer) clearTimeout(reconnectTimer);
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              void startSocket();
            }, 1500);
            return;
          }

          // Non-transient: try twice, then give up and fall back to demo.
          attempts += 1;
          if (attempts > 2) {
            console.warn('[WA] giving up after 2 attempts, switching to DEMO');
            wantRun = false;
            lastError = 'Real WhatsApp connection failed. Running in DEMO mode.';
            void ensureDemoFallback();
            return;
          }

          if (reconnectTimer) clearTimeout(reconnectTimer);
          reconnectTimer = setTimeout(() => {
            reconnectTimer = null;
            void startSocket();
          }, 1500);
        }
      } catch (e) {
        console.error('[WA] connection.update handler error:', (e as Error).message);
      }
    });

    s.ev.on('messages.upsert', (ev: any) => void handleUpsert(s, ev.messages));

    s.ev.on('messages.update', (updates: any[]) => {
      for (const u of updates || []) {
        const st = typeof u?.update?.status === 'number' ? mapAck(u.update.status) : null;
        if (st && u?.key?.id) void touchStatus(u.key.id, st);
      }
    });
  } catch (e) {
    lastError = (e as Error).message;
    state = 'IDLE';
    sock = null;
    console.error('[WA] start failed:', lastError);
  } finally {
    starting = false;
  }
}

function wipeAuth(): void {
  try {
    fs.rmSync(AUTH_DIR, { recursive: true, force: true });
  } catch {
    /* ignore */
  }
}

async function logout(): Promise<void> {
  wantRun = false;
  demoForced = false;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (qrTimer) {
    clearTimeout(qrTimer);
    qrTimer = null;
  }
  try {
    await sock?.logout?.();
  } catch {
    /* already closed */
  }
  try {
    sock?.end?.(undefined);
  } catch {
    /* ignore */
  }
  sock = null;
  realConnectivity = false;
  wipeAuth();
  me = null;
  lastQr = null;
  pairingCode = null;
  pairPhone = null;
  state = 'LOGGED_OUT';
  connectedAt = 0;
  clearConnState();
}

// ---------------------------------------------------------------------------
// Demo fallback
// ---------------------------------------------------------------------------
async function seedDemoChats(): Promise<void> {
  const samples = [
    { phone: '919905086662', name: 'Rahul Sharma', text: 'Hi, I wanted to ask about the MBBS admission process for this year.' },
    { phone: '918826945511', name: 'Aman Verma', text: 'Thank you for the information about MBA programs. When can I visit the office?' },
    { phone: '919630581122', name: 'Priya Patel', text: 'When is the next intake for B.Tech Computer Science? Are scholarships available?' },
  ];
  for (const s of samples) {
    const existing = await db.waChat.findUnique({ where: { chatKey: s.phone } });
    if (existing) continue;
    const ts = Date.now() - Math.floor(Math.random() * 86400000);
    await db.waChat.create({
      data: {
        chatKey: s.phone,
        phone: s.phone,
        name: s.name,
        lastTs: BigInt(ts),
        lastText: s.text,
      },
    });
    const seq = await nextWaSeq();
    await db.waMessage.create({
      data: {
        id: `demo_in_${s.phone}_${ts}`,
        phone: s.phone,
        chatKey: s.phone,
        fromMe: 0,
        text: s.text,
        kind: 'text',
        ts: BigInt(ts),
        status: 'read',
        pushName: s.name,
        crm: 0,
        edited: 0,
        deleted: 0,
        seq: BigInt(seq),
      },
    });
  }
}

async function ensureDemoFallback(): Promise<void> {
  if (demoForced && state === 'CONNECTED') return;
  demoForced = true;
  state = 'CONNECTED';
  me = { phone: '910000000000', name: 'Demo Account' };
  connectedAt = Date.now();
  lastError = null;
  lastQr = null;
  pairingCode = null;
  realConnectivity = false;
  persistConnState();
  try {
    await seedDemoChats();
  } catch (e) {
    console.warn('[WA] seedDemoChats failed:', (e as Error).message);
  }
  console.log('[WA] running in DEMO mode');
}

// ---------------------------------------------------------------------------
// Sending (queued with gap, daily cap)
// ---------------------------------------------------------------------------
let sendChain: Promise<unknown> = Promise.resolve();

function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = sendChain.then(job, job);
  sendChain = run.then(
    () => sleep(SEND_GAP_MS),
    () => sleep(SEND_GAP_MS)
  );
  return run as Promise<T>;
}

async function sendTextReal(toRaw: string, text: string, by?: string): Promise<WaMsg> {
  if (state !== 'CONNECTED' || !sock || !realConnectivity) {
    throw new HttpError(409, 'WhatsApp is not connected. Link your phone first.');
  }
  const phone = normalizePhone(toRaw);
  if (!/^\d{11,15}$/.test(phone)) throw new HttpError(400, 'Invalid phone number.');
  const body = String(text || '').trim();
  if (!body) throw new HttpError(400, 'Message is empty.');
  if (body.length > 4000) throw new HttpError(400, 'Message too long (max 4000 chars).');

  const sentToday = await todayCount();
  if (sentToday >= DAILY_LIMIT) {
    throw new HttpError(429, `Daily safety limit reached (${DAILY_LIMIT} messages). This protects your number from WhatsApp bans.`);
  }

  return enqueue(async () => {
    if (state !== 'CONNECTED' || !sock || !realConnectivity) {
      throw new HttpError(409, 'WhatsApp disconnected while sending.');
    }
    let jid = `${phone}@s.whatsapp.net`;
    try {
      const check = await sock.onWhatsApp(jid);
      if (Array.isArray(check) && check[0]) {
        if (check[0].exists === false) throw new HttpError(422, 'This number is not registered on WhatsApp.');
        if (check[0].jid) jid = check[0].jid;
      }
    } catch (e) {
      if (e instanceof HttpError) throw e;
      // lookup failure is non-fatal
    }

    try {
      await sock.presenceSubscribe(jid);
      await sock.sendPresenceUpdate('composing', jid);
      await sleep(150);
      await sock.sendPresenceUpdate('paused', jid);
    } catch {
      /* presence is best-effort */
    }

    const sent = await sock.sendMessage(jid, { text: body });
    await bumpDaily();
    const id: string = sent?.key?.id || `local_${Date.now()}`;
    const { msg } = await upsertMessage({
      id,
      phone,
      chatKey: phone,
      fromMe: true,
      text: body,
      kind: 'text',
      ts: Date.now(),
      status: 'sent',
      by,
    });
    return msg;
  });
}

async function sendTextDemo(toRaw: string, text: string, by?: string): Promise<WaMsg> {
  const phone = normalizePhone(toRaw);
  if (!/^\d{11,15}$/.test(phone)) throw new HttpError(400, 'Invalid phone number.');
  const body = String(text || '').trim();
  if (!body) throw new HttpError(400, 'Message is empty.');

  const id = `demo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const { msg } = await upsertMessage({
    id,
    phone,
    chatKey: phone,
    fromMe: true,
    text: body,
    kind: 'text',
    ts: Date.now(),
    status: 'sent',
    by,
  });

  // Simulate delivery + read receipts after a short delay.
  setTimeout(() => void touchStatus(id, 'delivered'), 1500);
  setTimeout(() => void touchStatus(id, 'read'), 4000);
  return msg;
}

// ---------------------------------------------------------------------------
// Exported API
// ---------------------------------------------------------------------------
export async function waStatus(): Promise<GatewayStatus> {
  return refreshStatusCounters();
}

export async function waChats(): Promise<WaChat[]> {
  try {
    const rows = await db.waChat.findMany({ orderBy: { lastTs: 'desc' } });
    return rows.map(rowToChat);
  } catch (e) {
    console.warn('[WA] waChats failed:', (e as Error).message);
    return [];
  }
}

/** Expand a chatKey/phone into lookup variants (91…, 10-digit, raw). */
function chatKeyVariants(raw: string): string[] {
  const d = String(raw || '').replace(/\D/g, '');
  if (!d) return raw ? [raw] : [];
  const keys = new Set<string>([String(raw), d]);
  if (d.length === 10) {
    keys.add('91' + d);
    keys.add('+91' + d);
  }
  if (d.length > 10) {
    keys.add(d.slice(-10));
    if (d.startsWith('91') && d.length === 12) keys.add(d);
  }
  return [...keys].filter(Boolean);
}

export type WaMessagesQuery = {
  /** Incremental poll: return rows with seq > since (newest activity). */
  since?: number;
  /**
   * How many newest messages the client already has.
   * skip=offset on ts-desc → next older page (WhatsApp scroll-up).
   */
  offset?: number;
  /** Page size for initial/older loads. Default 40. */
  limit?: number;
  /** When true with since, force live-poll path even if limit is set. */
  poll?: boolean;
};

/**
 * WhatsApp-style paging:
 * - offset 0 → latest `limit` messages (bottom first)
 * - offset N → older page after the N newest
 * - poll/since → live deltas after last known seq
 */
export async function waMessages(
  chatKey: string,
  opts: number | WaMessagesQuery = {},
): Promise<{ messages: WaMsg[]; hasMore: boolean }> {
  if (!chatKey) return { messages: [], hasMore: false };
  const q: WaMessagesQuery = typeof opts === 'number' ? { since: opts, poll: true } : opts || {};
  const since = Number(q.since || 0);
  const offset = Math.max(0, Number(q.offset) || 0);
  const limit = Math.min(Math.max(Number(q.limit) || 40, 1), 200);
  const isPoll = q.poll === true || (since > 0 && q.offset === undefined && q.limit === undefined);

  try {
    const variants = chatKeyVariants(chatKey);
    const baseWhere = {
      deleted: 0,
      OR: [{ chatKey: { in: variants } }, { phone: { in: variants } }],
    };

    if (isPoll && since > 0) {
      const rows = await db.waMessage.findMany({
        where: { ...baseWhere, seq: { gt: BigInt(since) } },
        orderBy: { ts: 'asc' },
        take: 500,
      });
      const map = new Map<string, (typeof rows)[0]>();
      for (const row of rows) map.set(row.id, row);
      return {
        messages: [...map.values()].sort((a, b) => Number(a.ts) - Number(b.ts)).map(rowToMsg),
        hasMore: false,
      };
    }

    const rows = await db.waMessage.findMany({
      where: baseWhere,
      orderBy: [{ ts: 'desc' }, { id: 'desc' }],
      skip: offset,
      take: limit + 1,
    });
    const hasMore = rows.length > limit;
    const page = (hasMore ? rows.slice(0, limit) : rows)
      .slice()
      .reverse()
      .map(rowToMsg);
    return { messages: page, hasMore };
  } catch (e) {
    console.warn('[WA] waMessages failed:', (e as Error).message);
    return { messages: [], hasMore: false };
  }
}

export async function waConnect(): Promise<GatewayStatus> {
  demoForced = false; // admin is explicitly asking for a real connection
  if (state === 'CONNECTED' && realConnectivity) return refreshStatusCounters();
  attempts = 0;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (state === 'LOGGED_OUT') state = 'IDLE';
  void startSocket();
  await sleep(600);
  return refreshStatusCounters();
}

export async function waPair(phoneRaw: string): Promise<GatewayStatus> {
  const phone = normalizePhone(phoneRaw);
  if (!/^\d{11,15}$/.test(phone)) throw new HttpError(400, 'Enter a valid mobile number.');
  if (state === 'CONNECTED' && realConnectivity) throw new HttpError(409, 'Already connected.');
  demoForced = false;
  pairPhone = phone;
  pairingCode = null;
  attempts = 0;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (sock) {
    try {
      sock.end?.(undefined);
    } catch {
      /* ignore */
    }
    sock = null;
    realConnectivity = false;
  }
  void startSocket();
  for (let i = 0; i < 15 && !pairingCode; i++) await sleep(1000);
  return refreshStatusCounters();
}

export async function waLogout(): Promise<GatewayStatus> {
  await logout();
  return refreshStatusCounters();
}

export async function waForceDemo(): Promise<GatewayStatus> {
  wantRun = false;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (qrTimer) {
    clearTimeout(qrTimer);
    qrTimer = null;
  }
  try {
    await sock?.end?.(undefined);
  } catch {
    /* ignore */
  }
  sock = null;
  realConnectivity = false;
  await ensureDemoFallback();
  return refreshStatusCounters();
}

export async function waSend(to: string, text: string, by?: string): Promise<WaMsg> {
  // If we have a saved session and we're not in demo mode, wait briefly for the socket.
  if (hasSession() && !demoForced) {
    for (let i = 0; i < 6; i++) {
      if (sock && state === 'CONNECTED' && realConnectivity) break;
      await sleep(250);
    }
    if (sock && state === 'CONNECTED' && realConnectivity) {
      try {
        return await sendTextReal(to, text, by);
      } catch (e) {
        if (e instanceof HttpError) throw e;
        console.warn('[WA] real send failed, falling back to demo:', (e as Error).message);
      }
    }
  }
  return sendTextDemo(to, text, by);
}

export async function waInjectIncoming(phoneRaw: string, text: string, pushName?: string): Promise<WaMsg> {
  const phone = normalizePhone(phoneRaw);
  if (!/^\d{11,15}$/.test(phone)) throw new HttpError(400, 'Invalid phone number.');
  const body = String(text || '').trim();
  if (!body) throw new HttpError(400, 'Message is empty.');
  const id = `inj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const { msg } = await upsertMessage({
    id,
    phone,
    chatKey: phone,
    fromMe: false,
    text: body,
    kind: 'text',
    ts: Date.now(),
    status: 'read',
    pushName,
  });
  return msg;
}

export async function waEditMessage(id: string, text: string): Promise<WaMsg> {
  const body = String(text || '').trim();
  if (!body) throw new HttpError(400, 'Message is empty.');
  const row = await db.waMessage.findUnique({ where: { id } });
  if (!row) throw new HttpError(404, 'Message not found.');

  // If we have a real socket and the message is outbound, propagate the edit via Baileys.
  if (sock && realConnectivity && row.fromMe && row.phone) {
    try {
      const jid = `${row.phone}@s.whatsapp.net`;
      await sock.sendMessage(jid, { text: body, edit: id });
    } catch (e) {
      console.warn('[WA] Baileys edit failed:', (e as Error).message);
    }
  }

  const seq = await nextWaSeq();
  await db.waMessage.update({
    where: { id },
    data: { text: body, edited: 1, seq: BigInt(seq) },
  });

  // Propagate the edit into the lead's WhatsApp history.
  if (row.phone) {
    try {
      const leadId = await findLeadIdByPhone(row.phone);
      if (leadId) {
        await mutateLead(leadId, (lead: any) => {
          const hist: any[] = lead.whatsappHistory || [];
          const at = hist.findIndex((h: any) => h.id === `WA-${id}`);
          if (at === -1) return null;
          const copy = [...hist];
          copy[at] = { ...copy[at], message: body, edited: true };
          return { ...lead, whatsappHistory: copy };
        });
      }
    } catch (e) {
      console.warn('[WA] lead history edit propagate failed:', (e as Error).message);
    }
  }

  return rowToMsg({ ...row, text: body, edited: true, seq: BigInt(seq) });
}

export async function waDeleteMessage(
  id: string,
  opts?: { scope?: 'everyone' | 'me'; leadId?: string },
): Promise<{ ok: boolean; id: string; scope: 'everyone' | 'me' }> {
  const scope = opts?.scope === 'me' ? 'me' : 'everyone';
  const rawId = id.startsWith('WA-') ? id.slice(3) : id;
  const crmId = id.startsWith('WA-') ? id : `WA-${id}`;

  // Delete for me — CRM-only hide (no WhatsApp revoke)
  if (scope === 'me') {
    const leadId =
      opts?.leadId ||
      (await (async () => {
        const row = await db.waMessage.findUnique({ where: { id: rawId } });
        return row?.phone ? await findLeadIdByPhone(row.phone) : null;
      })());
    if (leadId) {
      await mutateLead(leadId, (lead: any) => {
        const hist: any[] = lead.whatsappHistory || [];
        const at = hist.findIndex((h: any) => h.id === crmId || h.id === id || h.id === rawId);
        if (at === -1) return null;
        const copy = [...hist];
        copy[at] = { ...copy[at], deletedForMe: true };
        return { ...lead, whatsappHistory: copy };
      });
    }
    return { ok: true, id: rawId, scope: 'me' };
  }

  const row = await db.waMessage.findUnique({ where: { id: rawId } });

  // Optimistic / CRM-only messages may not exist in WaMessage table yet
  if (row && sock && realConnectivity && row.fromMe && row.phone) {
    try {
      const jid = `${row.phone}@s.whatsapp.net`;
      await sock.sendMessage(jid, { delete: { remoteJid: jid, fromMe: true, id: rawId } });
    } catch (e) {
      console.warn('[WA] Baileys delete failed:', (e as Error).message);
    }
  }

  if (row) {
    const seq = await nextWaSeq();
    await db.waMessage.update({
      where: { id: rawId },
      data: { deleted: 1, seq: BigInt(seq) },
    });
  }

  const leadId =
    opts?.leadId ||
    (row?.phone ? await findLeadIdByPhone(row.phone) : null);

  if (leadId) {
    try {
      await mutateLead(leadId, (lead: any) => {
        const hist: any[] = lead.whatsappHistory || [];
        const at = hist.findIndex((h: any) => h.id === crmId || h.id === id || h.id === rawId);
        if (at === -1) return null;
        const copy = [...hist];
        copy[at] = {
          ...copy[at],
          deleted: true,
          message: 'This message was deleted',
        };
        return { ...lead, whatsappHistory: copy };
      });
    } catch (e) {
      console.warn('[WA] lead history delete propagate failed:', (e as Error).message);
    }
  }

  return { ok: true, id: rawId, scope: 'everyone' };
}

export async function waSetTyping(phoneRaw: string): Promise<{ ok: boolean }> {
  if (!sock || !realConnectivity || state !== 'CONNECTED') return { ok: false };
  const phone = normalizePhone(phoneRaw);
  if (!/^\d{11,15}$/.test(phone)) return { ok: false };
  try {
    const jid = `${phone}@s.whatsapp.net`;
    await sock.sendPresenceUpdate('composing', jid);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function waGetPresence(phoneRaw: string): Promise<{ presence: string; lastSeen: number }> {
  if (!sock || !realConnectivity || state !== 'CONNECTED') {
    return { presence: 'unknown', lastSeen: 0 };
  }
  const phone = normalizePhone(phoneRaw);
  if (!/^\d{11,15}$/.test(phone)) return { presence: 'unknown', lastSeen: 0 };
  try {
    const jid = `${phone}@s.whatsapp.net`;
    await sock.presenceSubscribe(jid);
    const p = (sock as any).presence?.[jid];
    return {
      presence: p?.lastKnownPresence || 'unknown',
      lastSeen: p?.lastSeen ? Number(p.lastSeen) : 0,
    };
  } catch {
    return { presence: 'unknown', lastSeen: 0 };
  }
}

// ---------------------------------------------------------------------------
// Auto-start (singleton-guarded so HMR doesn't spawn multiple sockets)
// ---------------------------------------------------------------------------
if (!WA_GLOBAL.__waStarted) {
  WA_GLOBAL.__waStarted = true;
  if (hasSession()) {
    console.log('[WA] saved session found, reconnecting...');
    void startSocket();
  } else {
    void ensureDemoFallback();
  }
}
