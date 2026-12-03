/**
 * Browser client for the WhatsApp gateway.
 * Link status (QR / connected) + send/edit/delete + chat message polling.
 */
import { useEffect, useRef, useState } from 'react';
import { api } from './api';

export type GatewayState = 'IDLE' | 'CONNECTING' | 'QR' | 'CONNECTED' | 'LOGGED_OUT';

export interface GatewayStatus {
  state: GatewayState;
  qr: string | null;
  pairingCode: string | null;
  me: { phone: string; name: string } | null;
  paired: boolean;
  lastError: string | null;
  connectedAt: number | null;
  sentToday: number;
  dailyLimit: number;
  engine: string;
  demoMode?: boolean;
  today?: string;
}

export interface GatewayMessage {
  id: string;
  phone: string;
  fromMe: boolean;
  text: string;
  ts: number;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  edited?: boolean;
  deleted?: boolean;
}

export interface WaDbMessage {
  id: string;
  phone: string;
  chatKey: string;
  fromMe: boolean;
  text: string;
  kind: string;
  fileName?: string | null;
  ts: number;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  pushName?: string | null;
  by?: string | null;
  crm: boolean;
  edited: boolean;
  deleted: boolean;
  seq: number;
}

const EMPTY: GatewayStatus = {
  state: 'IDLE',
  qr: null,
  pairingCode: null,
  me: null,
  paired: false,
  lastError: null,
  connectedAt: null,
  sentToday: 0,
  dailyLimit: 300,
  engine: '',
};

type Listener = (s: GatewayStatus, online: boolean, error: string | null) => void;

class WhatsAppGatewayClient {
  private listeners = new Set<Listener>();
  private status: GatewayStatus = EMPTY;
  private online = false;
  private error: string | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private running = false;
  private busy = false;

  private emit() {
    this.listeners.forEach((l) => l(this.status, this.online, this.error));
  }

  async refresh() {
    if (this.busy) return;
    this.busy = true;
    try {
      this.status = await api<GatewayStatus>('/api/wa/status');
      this.online = true;
      this.error = null;
    } catch (e: any) {
      this.online = false;
      this.error = e?.message || 'Gateway unreachable';
    } finally {
      this.busy = false;
      this.emit();
    }
  }

  private schedule() {
    if (!this.running) return;
    const hidden = typeof document !== 'undefined' && document.hidden;
    const fast = this.status.state === 'QR' || this.status.state === 'CONNECTING';
    this.timer = setTimeout(async () => {
      await this.refresh();
      this.schedule();
    }, hidden ? 20000 : fast ? 2000 : 6000);
  }

  start() {
    if (this.running) return;
    this.running = true;
    void this.refresh().then(() => this.schedule());
  }

  onStatus(l: Listener): () => void {
    this.listeners.add(l);
    l(this.status, this.online, this.error);
    return () => this.listeners.delete(l);
  }

  async connect() {
    this.status = await api<GatewayStatus>('/api/wa/connect', { method: 'POST', json: {} });
    this.emit();
  }

  async pairWithPhone(phone: string) {
    this.status = await api<GatewayStatus>('/api/wa/pair', { method: 'POST', json: { phone } });
    this.emit();
  }

  async logout() {
    this.status = await api<GatewayStatus>('/api/wa/logout', { method: 'POST', json: {} });
    this.emit();
  }

  async sendText(to: string, text: string): Promise<GatewayMessage> {
    const data = await api<{ ok: boolean; message: GatewayMessage }>('/api/wa/send', {
      method: 'POST',
      json: { to, text },
    });
    return data.message;
  }

  async editMessage(id: string, text: string): Promise<GatewayMessage> {
    const data = await api<{ ok: boolean; message: GatewayMessage }>('/api/wa/edit', {
      method: 'POST',
      json: { id, text },
    });
    return data.message;
  }

  async deleteMessage(
    id: string,
    opts?: { scope?: 'everyone' | 'me'; leadId?: string },
  ): Promise<{ ok: boolean; id: string; scope?: 'everyone' | 'me' }> {
    return api<{ ok: boolean; id: string; scope?: 'everyone' | 'me' }>('/api/wa/delete', {
      method: 'POST',
      json: { id, scope: opts?.scope || 'everyone', leadId: opts?.leadId },
    });
  }

  async sendTyping(phone: string): Promise<{ ok: boolean }> {
    return api<{ ok: boolean }>('/api/wa/typing', { method: 'POST', json: { phone } });
  }

  async getPresence(phone: string): Promise<{ presence: string; lastSeen: number }> {
    return api<{ presence: string; lastSeen: number }>(
      `/api/wa/presence?phone=${encodeURIComponent(phone)}`,
    );
  }

  async fetchMessages(
    chatKey: string,
    opts: { since?: number; offset?: number; limit?: number; poll?: boolean } = {},
  ): Promise<{ messages: WaDbMessage[]; hasMore: boolean }> {
    if (!chatKey) return { messages: [], hasMore: false };
    try {
      const params = new URLSearchParams({ chatKey });
      if (opts.poll && opts.since != null && opts.since > 0) {
        params.set('since', String(opts.since));
        params.set('poll', '1');
      } else {
        if (opts.offset != null) params.set('offset', String(opts.offset));
        if (opts.limit != null) params.set('limit', String(opts.limit));
      }
      const data = await api<{ messages: WaDbMessage[]; hasMore?: boolean }>(
        `/api/wa/messages?${params.toString()}`,
      );
      return { messages: data.messages || [], hasMore: !!data.hasMore };
    } catch {
      return { messages: [], hasMore: false };
    }
  }
}

export const whatsappGateway = new WhatsAppGatewayClient();

export function useWhatsAppGateway() {
  const [snap, setSnap] = useState<{ status: GatewayStatus; online: boolean; error: string | null }>({
    status: EMPTY,
    online: false,
    error: null,
  });

  useEffect(() => {
    whatsappGateway.start();
    return whatsappGateway.onStatus((status, online, error) => setSnap({ status, online, error }));
  }, []);

  return {
    status: snap.status,
    online: snap.online,
    error: snap.error,
    connected: snap.online && snap.status.state === 'CONNECTED',
    client: whatsappGateway,
  };
}

function collapseEchoes(list: WaDbMessage[]): WaDbMessage[] {
  const out: WaDbMessage[] = [];
  for (const m of list) {
    const twin = out.find(
      (p) =>
        p.fromMe === m.fromMe &&
        String(p.text || '').trim() === String(m.text || '').trim() &&
        Math.abs(Number(p.ts) - Number(m.ts)) < 8000,
    );
    if (twin) {
      if (Number(m.seq) >= Number(twin.seq)) out[out.indexOf(twin)] = m;
      continue;
    }
    out.push(m);
  }
  return out;
}

const PAGE_SIZE = 40;

/**
 * WhatsApp-style chat paging:
 * - open chat → load latest PAGE_SIZE (bottom first)
 * - scroll up / loadOlder → next older page via offset
 * - poll → append only new seq deltas
 */
export function useWaMessages(chatKey: string | null | undefined) {
  const [messages, setMessages] = useState<WaDbMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const seqRef = useRef(0);
  /** Contiguous newest→oldest window size used as DB skip offset */
  const offsetRef = useRef(0);
  const oldestTsRef = useRef<number | null>(null);
  const hasMoreRef = useRef(false);
  const loadingOlderRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatKeyRef = useRef<string | null | undefined>(undefined);
  const fetchGenRef = useRef(0);

  const mergeInto = (
    gen: number,
    key: string,
    fresh: WaDbMessage[],
    mode: 'reset' | 'append' | 'prepend',
  ) => {
    if (gen !== fetchGenRef.current || chatKeyRef.current !== key) return 0;
    let addedNew = 0;
    setMessages((prev) => {
      if (gen !== fetchGenRef.current || chatKeyRef.current !== key) return prev;
      const floor = oldestTsRef.current;
      const map = new Map((mode === 'reset' ? [] : prev).map((m) => [m.id, m]));
      for (const m of fresh) {
        if (mode === 'append' && !map.has(m.id) && floor != null && m.ts < floor) continue;
        if (!map.has(m.id)) addedNew += 1;
        map.set(m.id, m);
      }
      const next = collapseEchoes(Array.from(map.values()).sort((a, b) => a.ts - b.ts));
      if (next.length > 0) {
        oldestTsRef.current = next[0].ts;
        seqRef.current = next.reduce((m, msg) => Math.max(m, msg.seq), 0);
      } else {
        oldestTsRef.current = null;
      }
      return next;
    });
    if (mode === 'reset') offsetRef.current = fresh.length;
    else if (mode === 'prepend') offsetRef.current += fresh.length;
    else if (mode === 'append') offsetRef.current += addedNew;
    return addedNew;
  };

  const loadLatest = async (key: string, gen: number) => {
    const { messages: fresh, hasMore: more } = await whatsappGateway.fetchMessages(key, {
      offset: 0,
      limit: PAGE_SIZE,
    });
    if (gen !== fetchGenRef.current || chatKeyRef.current !== key) return;
    hasMoreRef.current = more;
    setHasMore(more);
    if (fresh.length === 0) {
      setMessages([]);
      offsetRef.current = 0;
      oldestTsRef.current = null;
      return;
    }
    seqRef.current = 0;
    mergeInto(gen, key, fresh, 'reset');
  };

  const pollNewer = async (key: string, gen: number) => {
    if (!seqRef.current) return;
    const { messages: fresh } = await whatsappGateway.fetchMessages(key, {
      since: seqRef.current,
      poll: true,
    });
    if (gen !== fetchGenRef.current || chatKeyRef.current !== key) return;
    if (fresh.length === 0) return;
    mergeInto(gen, key, fresh, 'append');
  };

  const loadOlder = async () => {
    const key = chatKeyRef.current;
    if (!key || !hasMoreRef.current || loadingOlderRef.current) return false;
    const gen = fetchGenRef.current;
    const offset = offsetRef.current;
    if (offset <= 0) return false;
    loadingOlderRef.current = true;
    setLoadingOlder(true);
    try {
      const { messages: fresh, hasMore: more } = await whatsappGateway.fetchMessages(key, {
        offset,
        limit: PAGE_SIZE,
      });
      if (gen !== fetchGenRef.current || chatKeyRef.current !== key) return false;
      if (fresh.length === 0) {
        hasMoreRef.current = false;
        setHasMore(false);
        return false;
      }
      hasMoreRef.current = more;
      setHasMore(more);
      mergeInto(gen, key, fresh, 'prepend');
      return true;
    } finally {
      loadingOlderRef.current = false;
      if (gen === fetchGenRef.current) setLoadingOlder(false);
    }
  };

  const refresh = () => {
    const key = chatKeyRef.current;
    if (!key) return;
    void pollNewer(key, fetchGenRef.current);
  };

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (!chatKey) {
      fetchGenRef.current += 1;
      chatKeyRef.current = null;
      setMessages([]);
      setHasMore(false);
      hasMoreRef.current = false;
      seqRef.current = 0;
      offsetRef.current = 0;
      oldestTsRef.current = null;
      setLoading(false);
      setLoadingOlder(false);
      return;
    }

    const isNewChat = chatKey !== chatKeyRef.current;
    chatKeyRef.current = chatKey;
    const gen = ++fetchGenRef.current;

    if (isNewChat) {
      setMessages([]);
      setHasMore(false);
      hasMoreRef.current = false;
      seqRef.current = 0;
      offsetRef.current = 0;
      oldestTsRef.current = null;
      setLoading(true);
      void (async () => {
        await loadLatest(chatKey, gen);
        if (gen === fetchGenRef.current && chatKeyRef.current === chatKey && offsetRef.current === 0) {
          await new Promise((r) => setTimeout(r, 350));
          if (gen === fetchGenRef.current && chatKeyRef.current === chatKey) {
            await loadLatest(chatKey, gen);
          }
        }
        if (gen === fetchGenRef.current) setLoading(false);
      })();
    }

    const tick = async () => {
      const hidden = typeof document !== 'undefined' && document.hidden;
      if (!hidden && chatKeyRef.current) {
        await pollNewer(chatKeyRef.current, fetchGenRef.current);
      }
      timerRef.current = setTimeout(tick, 2500);
    };
    timerRef.current = setTimeout(tick, 2500);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatKey]);

  return { messages, loading, loadingOlder, hasMore, loadOlder, refresh };
}
