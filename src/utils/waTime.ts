/**
 * WhatsApp / Unified Inbox time helpers.
 * Always format in Asia/Kolkata so EC2 (UTC) and browsers stay consistent.
 */

const IST = 'Asia/Kolkata';

export type TimedMessage = {
  ts?: number;
  timestamp?: string;
};

/** Best-effort epoch ms from a WhatsApp message. */
export function getMsgTs(msg: TimedMessage | null | undefined): number {
  if (!msg) return 0;
  if (typeof msg.ts === 'number' && Number.isFinite(msg.ts) && msg.ts > 0) return msg.ts;

  const raw = String(msg.timestamp || '').trim();
  if (!raw) return 0;
  if (/^\d+$/.test(raw)) {
    const n = Number(raw);
    return raw.length >= 13 ? n : raw.length === 10 ? n * 1000 : n;
  }

  const iso = Date.parse(raw);
  if (Number.isFinite(iso)) return iso;

  // en-IN style: "12 Nov 2026, 4:42 pm" / "12/11/2026, 4:42 pm"
  const m = raw.match(
    /^(\d{1,2})[\/\-\s]([A-Za-z]{3,}|\d{1,2})[\/\-\s](\d{2,4}),?\s+(\d{1,2}):(\d{2})\s*(am|pm)?/i
  );
  if (m) {
    const day = Number(m[1]);
    const monRaw = m[2];
    const year = Number(m[3].length === 2 ? `20${m[3]}` : m[3]);
    let hour = Number(m[4]);
    const minute = Number(m[5]);
    const ampm = (m[6] || '').toLowerCase();
    if (ampm === 'pm' && hour < 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;

    const months: Record<string, number> = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
    };
    const month = /^\d+$/.test(monRaw)
      ? Number(monRaw) - 1
      : months[monRaw.slice(0, 3).toLowerCase()];
    if (month >= 0 && month <= 11) {
      // Interpret as IST wall-clock → UTC epoch
      const asUtc = Date.UTC(year, month, day, hour - 5, minute - 30);
      if (Number.isFinite(asUtc)) return asUtc;
    }
  }
  return 0;
}

/** Persistable display string (IST). */
export function formatWaTimestamp(ts: number = Date.now()): string {
  return new Date(ts).toLocaleString('en-IN', {
    timeZone: IST,
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/** Chat-list clock (WhatsApp-style). */
export function formatWaListTime(msg: TimedMessage | null | undefined): string {
  const ts = getMsgTs(msg);
  if (!ts) return 'New';

  const now = new Date();
  const d = new Date(ts);
  // Compare calendar day in IST
  const istNowParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const istMsgParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);

  const timeStr = d.toLocaleTimeString('en-IN', {
    timeZone: IST,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  if (istMsgParts === istNowParts) return timeStr;

  const yesterday = new Date(now.getTime() - 86400000);
  const istYParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(yesterday);
  if (istMsgParts === istYParts) return 'Yesterday';

  return d.toLocaleDateString('en-IN', {
    timeZone: IST,
    day: '2-digit',
    month: 'short',
  });
}

/** Message bubble time. */
export function formatWaBubbleTime(msg: TimedMessage | null | undefined): string {
  const ts = getMsgTs(msg);
  if (!ts) return String(msg?.timestamp || '');
  return new Date(ts).toLocaleString('en-IN', {
    timeZone: IST,
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/** Last activity ms for a lead based on WhatsApp history (fallback 0). */
export function getLastWhatsAppTs(history: TimedMessage[] | undefined | null): number {
  if (!history || history.length === 0) return 0;
  let max = 0;
  for (const m of history) {
    const t = getMsgTs(m);
    if (t > max) max = t;
  }
  // Prefer chronological last entry if timestamps missing
  if (!max) {
    const last = history[history.length - 1];
    return getMsgTs(last);
  }
  return max;
}
