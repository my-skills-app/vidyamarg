/**
 * Keeps React state arrays in sync with the server (Next.js + Prisma + SQLite):
 *  - hydrate: full load after login
 *  - push:    changed / new / deleted items are sent (debounced), server returns the merged copy
 *  - pull:    polls for changes made by other users, webhooks, WhatsApp, etc.
 * The server enforces role permissions; the UI never needs to know about them.
 *
 * Adaptations for the Next.js port:
 *  - Push debounce tightened to 200ms (was 700ms) so optimistic UI feels snappy.
 *  - Poll interval tightened to 1500ms (active) / 800ms (hidden) (was 4000/20000ms).
 *  - Initial poll fires after 1500ms (was 4000ms).
 *  - Outbound WhatsApp messages that are still optimistic (id prefix `WA-optimistic-`)
 *    are stripped from lead payloads before pushing to the server. The real message
 *    is delivered by `/api/wa/send` and then synced back, after which
 *    `removeOptimisticWhatsAppMessages` clears the placeholder locally.
 */
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import { dedupeWhatsAppHistory, normalizeLead } from '../utils/normalizeLead';

function mergeWhatsAppHistory(local: any, remote: any): any {
  if (!local || !remote) return remote || local;
  const rank: Record<string, number> = { pending: 1, failed: 1, sent: 2, delivered: 3, read: 4 };
  const map = new Map<string, any>();
  for (const x of remote.whatsappHistory || []) {
    if (x?.id) map.set(String(x.id), x);
  }
  for (const x of local.whatsappHistory || []) {
    if (!x?.id) continue;
    const id = String(x.id);
    if (id.startsWith('WA-optimistic-')) {
      map.set(id, x);
      continue;
    }
    const cur = map.get(id);
    if (!cur) map.set(id, x);
    else if ((rank[x.status] || 0) > (rank[cur.status] || 0)) map.set(id, { ...cur, ...x });
  }
  return {
    ...local,
    whatsappHistory: dedupeWhatsAppHistory(Array.from(map.values())),
  };
}

export interface SyncCollection {
  name: string; // server collection name
  items: any[];
  setItems: React.Dispatch<React.SetStateAction<any[]>>;
  keyOf?: (item: any) => string; // default: item.id
  readOnly?: boolean; // never push (e.g. data this user may not edit)
}

const defaultKey = (x: any) => String(x.id);

/** Strip optimistic WhatsApp placeholder messages (id prefix `WA-optimistic-`) from a lead. */
function stripOptimisticWhatsApp(item: any): any {
  if (!item || typeof item !== 'object') return item;
  const hist = item.whatsappHistory;
  if (!Array.isArray(hist) || hist.length === 0) return item;
  const filtered = hist.filter((m: any) => m && typeof m === 'object' && !String(m.id || '').startsWith('WA-optimistic-'));
  if (filtered.length === hist.length) return item;
  return { ...item, whatsappHistory: filtered };
}

export function useServerSync(enabled: boolean, cols: SyncCollection[]) {
  const [hydrated, setHydrated] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const colsRef = useRef(cols);
  colsRef.current = cols;
  const known = useRef<Record<string, Map<string, string>>>({}); // last server-confirmed JSON per record
  const cursor = useRef(0);
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pushing = useRef(false);
  const pullBusy = useRef(false);
  const failed = useRef<Record<string, number>>({});

  const mapFor = (name: string) => (known.current[name] ||= new Map());

  // ---- apply records coming from the server into React state
  const applyRemote = useCallback((records: Record<string, { id: string; data: any; deleted: boolean }[]>, replaceAll: boolean) => {
    for (const col of colsRef.current) {
      const recs = records[col.name];
      if (!recs) continue;
      const keyOf = col.keyOf || defaultKey;
      const m = mapFor(col.name);
      if (replaceAll) {
        m.clear();
        const next = recs
          .filter((r) => !r.deleted && r.data)
          .map((r) => (col.name === 'leads' ? normalizeLead(r.data) : r.data));
        next.forEach((d) => m.set(keyOf(d), JSON.stringify(d)));
        col.setItems(next);
        continue;
      }
      if (recs.length === 0) continue;
      col.setItems((prev) => {
        let list = [...prev];
        for (const r of recs) {
          const idx = list.findIndex((x) => keyOf(x) === r.id);
          if (r.deleted) {
            if (idx !== -1) list.splice(idx, 1);
            m.delete(r.id);
            continue;
          }
          const data = col.name === 'leads' ? normalizeLead(r.data) : r.data;
          const json = JSON.stringify(data);
          if (idx !== -1) {
            // don't clobber an edit that has not been pushed yet; the server merges it on push
            const local = JSON.stringify(list[idx]);
            if (local !== m.get(r.id) && local !== json) {
              // Still pull inbound WhatsApp history so chats don't go blank
              if (col.name === 'leads') {
                list[idx] = normalizeLead(mergeWhatsAppHistory(list[idx], data));
              }
              continue;
            }
            list[idx] = data;
          } else {
            list = [data, ...list];
          }
          m.set(r.id, json);
        }
        return list;
      });
    }
  }, []);

  // ---- initial load
  const hydrate = useCallback(async () => {
    try {
      const acc: Record<string, any[]> = {};
      let since = 0;
      for (let i = 0; i < 200; i++) {
        const page = await api<{ cursor: number; hasMore: boolean; records: Record<string, any[]> }>(`/api/sync?since=${since}&limit=2000`);
        for (const [name, recs] of Object.entries(page.records)) (acc[name] ||= []).push(...recs);
        since = page.cursor;
        if (!page.hasMore) break;
      }
      cursor.current = since;
      applyRemote(acc, true);
      setHydrated(true);
      setSyncError(null);
    } catch (e: any) {
      setSyncError(e?.message || 'Could not load data');
    }
  }, [applyRemote]);

  // ---- push local changes
  const flush = useCallback(async () => {
    if (pushing.current) return;
    pushing.current = true;
    try {
      const changes: any[] = [];
      const deletes: any[] = [];
      const sent = new Map<string, string>();
      for (const col of colsRef.current) {
        if (col.readOnly) continue;
        const keyOf = col.keyOf || defaultKey;
        const m = mapFor(col.name);
        const seen = new Set<string>();
        for (const it of col.items) {
          const k = keyOf(it);
          seen.add(k);
          // Strip optimistic WhatsApp placeholders from leads before pushing
          const itemToPush = col.name === 'leads' ? stripOptimisticWhatsApp(it) : it;
          const json = JSON.stringify(itemToPush);
          if (m.get(k) !== json) {
            if ((failed.current[`${col.name}:${k}`] || 0) >= 3) continue; // give up on permanently rejected items
            changes.push({ collection: col.name, id: k, data: itemToPush });
            sent.set(`${col.name}:${k}`, json);
          }
        }
        for (const k of Array.from(m.keys())) if (!seen.has(k)) deletes.push({ collection: col.name, id: k });
      }
      if (!changes.length && !deletes.length) return;

      for (let i = 0; i < Math.max(changes.length, deletes.length, 1); i += 200) {
        const res = await api<{ results: any[] }>('/api/sync/push', {
          method: 'POST',
          json: { changes: changes.slice(i, i + 200), deletes: deletes.slice(i, i + 200) },
        });
        for (const r of res.results) {
          const col = colsRef.current.find((c) => c.name === r.collection);
          if (!col) continue;
          const keyOf = col.keyOf || defaultKey;
          const m = mapFor(col.name);
          const fk = `${r.collection}:${r.id}`;
          if (!r.ok) {
            failed.current[fk] = (failed.current[fk] || 0) + 1;
            console.warn('[sync] rejected:', fk, r.error);
            if (failed.current[fk] >= 3) {
              // roll the item back to what the server has so the UI does not show unsaved data forever
              setSyncError(`Some changes were not saved: ${r.error}`);
              if (r.deleted === undefined) {
                api<any>(`/api/sync?since=0&limit=5000`).then((p) => applyRemote({ [r.collection]: p.records[r.collection] || [] }, true)).catch(() => undefined);
              }
            }
            continue;
          }
          delete failed.current[fk];
          if (r.deleted) {
            m.delete(r.id);
            continue;
          }
          const json = JSON.stringify(r.data);
          m.set(r.id, json);
          // server may have merged (e.g. WhatsApp history): show merged copy unless the user edited again meanwhile
          const pushedJson = sent.get(fk);
          col.setItems((prev) => prev.map((x) => (keyOf(x) === r.id && JSON.stringify(x) === pushedJson ? r.data : x)));
        }
      }
    } catch (e: any) {
      setSyncError(e?.message || 'Could not save changes');
    } finally {
      pushing.current = false;
    }
  }, [applyRemote]);

  // schedule a push whenever any collection changes
  useEffect(() => {
    if (!enabled || !hydrated) return;
    if (pushTimer.current) clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(() => void flush(), 200);
    return () => {
      if (pushTimer.current) clearTimeout(pushTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, hydrated, ...cols.map((c) => c.items)]);

  // ---- poll for remote changes
  const pull = useCallback(async () => {
    if (pullBusy.current || pushing.current) return;
    pullBusy.current = true;
    try {
      for (let i = 0; i < 20; i++) {
        const page = await api<{ cursor: number; hasMore: boolean; records: Record<string, any[]> }>(`/api/sync?since=${cursor.current}&limit=2000`);
        cursor.current = page.cursor;
        applyRemote(page.records, false);
        if (!page.hasMore) break;
      }
      setSyncError(null);
    } catch {
      /* transient; next poll retries */
    } finally {
      pullBusy.current = false;
    }
  }, [applyRemote]);

  useEffect(() => {
    if (!enabled) {
      setHydrated(false);
      known.current = {};
      cursor.current = 0;
      return;
    }
    void hydrate();
  }, [enabled, hydrate]);

  useEffect(() => {
    if (!enabled || !hydrated) return;
    let stop = false;
    let t: ReturnType<typeof setTimeout>;
    const loop = async () => {
      if (stop) return;
      await pull();
      t = setTimeout(loop, document.hidden ? 8000 : 1500);
    };
    t = setTimeout(loop, 1500);
    const onVis = () => {
      if (!document.hidden) void pull();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      stop = true;
      clearTimeout(t);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [enabled, hydrated, pull]);

  return { hydrated, syncError, syncNow: pull, flushNow: flush };
}
