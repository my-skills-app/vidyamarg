/**
 * Vidya Marg CRM — Lead activity sort utilities.
 *
 * Determines the most-recent activity timestamp for a lead by inspecting every
 * time-bearing field across its history arrays (WhatsApp, activities, calls,
 * emails, documents, payments) plus the lead's own `updatedAt`/`createdAt`.
 *
 * Returns milliseconds since epoch (number) so callers can feed the value into
 * standard numeric comparators or `new Date(ms)` for display.
 */

import type { Lead } from '@/types/crm';

/**
 * Parses any of the timestamp representations the CRM stores into a numeric
 * epoch-in-ms value. Accepts ISO strings, locale strings (`"10:42 AM"`), and
 * already-numeric values. Returns `NaN` for empty/garbage input so callers can
 * filter with `Number.isFinite`.
 */
function parseTs(value: unknown): number {
  if (value === null || value === undefined || value === '') return NaN;
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return NaN;
    // Pure numeric string (e.g. "1700000000000") — treat as epoch ms.
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed);
      // Heuristic: a 13-digit value is ms epoch, 10-digit is seconds.
      if (trimmed.length >= 13) return n;
      if (trimmed.length === 10) return n * 1000;
      return n;
    }
    const parsed = Date.parse(trimmed);
    return Number.isNaN(parsed) ? NaN : parsed;
  }
  if (value instanceof Date) {
    const t = value.getTime();
    return Number.isNaN(t) ? NaN : t;
  }
  return NaN;
}

/**
 * Pushes the maximum timestamp from a list of items, given a value-extractor.
 * Silently skips entries whose extracted timestamp cannot be parsed.
 */
function considerMax(
  currentMax: number,
  list: unknown[] | undefined | null,
  extract: (item: any) => unknown,
): number {
  if (!list || !Array.isArray(list)) return currentMax;
  let max = currentMax;
  for (const item of list) {
    if (!item) continue;
    const candidate = parseTs(extract(item));
    if (Number.isFinite(candidate) && candidate > max) {
      max = candidate;
    }
  }
  return max;
}

/**
 * Returns the most recent activity time for a lead, in ms-since-epoch.
 *
 * Inspects (in order of precedence — though precedence is just the iteration
 * order; we take the absolute max across all sources):
 *   - `whatsappHistory[].timestamp`
 *   - `activities[].timestamp`
 *   - `callLogs[].timestamp`
 *   - `emails[].timestamp`
 *   - `documents[].uploadedAt` and `documents[].verifiedAt`
 *   - `payments[].date`
 *   - `updatedAt`
 *   - `createdAt`
 *
 * If none of the above can be parsed (e.g. a brand-new lead with no history),
 * falls back to `Date.now()` so the lead still sorts reasonably instead of
 * dropping to the bottom (a `0`-epoch value would push it to the very end
 * which is misleading).
 */
export function getLeadLastActivityTime(lead: Partial<Lead> | null | undefined): number {
  if (!lead) return Date.now();

  let max = NaN;

  max = considerMax(max, lead.whatsappHistory, (m) =>
    typeof m?.ts === 'number' && Number.isFinite(m.ts) ? m.ts : m?.timestamp,
  );
  max = considerMax(max, lead.activities, (a) => a?.timestamp);
  max = considerMax(max, lead.callLogs, (c) => c?.timestamp);
  max = considerMax(max, lead.emails, (e) => e?.timestamp);
  // Documents have two candidate timestamps — uploadedAt then verifiedAt.
  if (Array.isArray(lead.documents)) {
    for (const d of lead.documents) {
      if (!d) continue;
      const up = parseTs(d.uploadedAt);
      if (Number.isFinite(up) && up > max) max = up;
      const ver = parseTs(d.verifiedAt);
      if (Number.isFinite(ver) && ver > max) max = ver;
    }
  }
  max = considerMax(max, lead.payments, (p) => p?.date);

  const updated = parseTs(lead.updatedAt);
  if (Number.isFinite(updated) && updated > max) max = updated;

  const created = parseTs(lead.createdAt);
  if (Number.isFinite(created) && created > max) max = created;

  if (!Number.isFinite(max)) {
    // No parseable timestamps anywhere — sort as "now" rather than 1970.
    return Date.now();
  }
  return max;
}

/**
 * Comparator that sorts leads with the **most recent activity first**.
 *
 * Usage: `leads.sort(byRecentActivity)`. Stable across equal timestamps
 * (returns `0` so the engine preserves insertion order).
 */
export function byRecentActivity(a: Partial<Lead>, b: Partial<Lead>): number {
  const ta = getLeadLastActivityTime(a);
  const tb = getLeadLastActivityTime(b);
  if (ta === tb) return 0;
  // Descending — newer first.
  return tb > ta ? 1 : -1;
}
