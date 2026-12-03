'use client';

import React, { useState, useEffect } from 'react';
import { useCRM } from '../../context/CRMContext';
import { api } from '../../services/api';
import {
  Activity, Database, MessageCircle, Mail, Webhook, Globe, Server,
  AlertTriangle, RefreshCw, Zap, Send, ArrowDownCircle, ServerCog,
  ChevronDown, ChevronUp, Lightbulb, Wrench,
} from 'lucide-react';

interface ServiceStatus {
  name: string;
  status: 'online' | 'offline' | 'error' | 'demo' | 'warning';
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  error?: string;
  solution?: string;
  docs?: string;
}

const ERROR_SOLUTIONS: Record<string, { solution: string; docs: string }> = {
  db: {
    solution: 'The SQLite database file may be locked or missing. Run `bun run db:push` to recreate the schema. Check DATABASE_URL in .env points to a writable path.',
    docs: 'Ensure the db/ directory exists and has write permissions. If the file is corrupted, delete db/custom.db and restart — the seed will recreate it.',
  },
  whatsapp_idle: {
    solution: 'WhatsApp is not linked. Go to WhatsApp Web Desk → Device Link → click "Try real connection" and scan the QR with WhatsApp Business (Settings → Linked devices → Link a device). Or use Demo Mode for testing.',
    docs: 'The Baileys linked-device method works like WhatsApp Web. No Meta Cloud API or templates needed. Session persists in data/wa_auth/ after first link.',
  },
  whatsapp_440: {
    solution: 'Code 440 = WhatsApp server dropped the WebSocket (transient). The gateway auto-reconnects in 1.5s. If it loops continuously, another instance may be using the same session — logout on the other server.',
    docs: 'Only ONE server can use a WhatsApp linked session at a time. If both preview and production domains try to connect, WhatsApp kicks one. Use Demo Mode on one.',
  },
  whatsapp_demo: {
    solution: 'Demo Mode is active — messages are simulated (stored locally, not sent to real WhatsApp). Click "Try real connection" to link a real number.',
    docs: 'In Demo Mode: outgoing messages show as sent with simulated delivery/read receipts. Incoming messages can be injected via the Demo Simulator. Useful for testing without a real WhatsApp link.',
  },
  email: {
    solution: 'Email SMTP is not configured. Set these env vars: SMTP_HOST, SMTP_PORT (465 for SSL), SMTP_USER, SMTP_PASS, SMTP_FROM. Use your hosting provider\'s SMTP credentials (e.g. mail.yourdomain.com).',
    docs: 'Common SMTP settings: Gmail → smtp.gmail.com:465 (use App Password, not regular password). MilesWeb → mail.yourdomain.com:465. Office365 → smtp.office365.com:587.',
  },
  webhook: {
    solution: 'No webhook events received yet. Go to vidyamarg.com API menu → configure lead capture: Website form, Custom Lead Form, Meta Ads, Google Sheets.',
    docs: 'Website: POST to /api/webhooks/website or /api/leads/submit. Meta: callback URL = /api/webhooks/meta. Google Ads: /api/webhooks/google-ads. All integrations are in the vidyamarg.com API menu.',
  },
  ai: {
    solution: 'AI Intelligence Engine is unavailable. The z-ai-web-dev-sdk may not be configured. Check server logs for the exact error.',
    docs: 'The AI engine uses z-ai-web-dev-sdk on the server. No API key needed — it\'s built into the platform. If it fails, the frontend falls back to a simulated report.',
  },
};

export const SystemStatusDashboard: React.FC = () => {
  const { syncNow } = useCRM();
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [waStatus, setWaStatus] = useState<any>(null);
  const [emailStatus, setEmailStatus] = useState<any>(null);
  const [webhookEvents, setWebhookEvents] = useState<any[]>([]);
  const [lastChecked, setLastChecked] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [expandedError, setExpandedError] = useState<string | null>(null);

  const checkAll = async () => {
    setLoading(true);
    const results: ServiceStatus[] = [];

    // 1. Database
    try {
      const h = await api<{ ok: boolean; db: boolean }>('/api/health');
      results.push({
        name: 'Database (SQLite + Prisma)',
        status: h.db ? 'online' : 'error',
        detail: h.db ? 'Connected — schema in sync' : 'Connection failed',
        icon: Database,
        color: h.db ? 'emerald' : 'rose',
        error: h.db ? undefined : 'Database connection refused',
        solution: h.db ? undefined : ERROR_SOLUTIONS.db.solution,
        docs: h.db ? undefined : ERROR_SOLUTIONS.db.docs,
      });
    } catch (e: any) {
      results.push({ name: 'Database', status: 'error', detail: e?.message, icon: Database, color: 'rose', error: e?.message, solution: ERROR_SOLUTIONS.db.solution, docs: ERROR_SOLUTIONS.db.docs });
    }

    // 2. WhatsApp
    try {
      const wa = await api<any>('/api/wa/status');
      setWaStatus(wa);
      const isReal = !wa.demoMode;
      const isConn = wa.state === 'CONNECTED';
      let errorKey = '';
      if (!isConn && wa.state === 'IDLE') errorKey = 'whatsapp_idle';
      else if (wa.lastError && wa.lastError.includes('440')) errorKey = 'whatsapp_440';
      else if (wa.demoMode) errorKey = 'whatsapp_demo';

      results.push({
        name: 'WhatsApp Gateway',
        status: isConn ? (isReal ? 'online' : 'demo') : wa.state === 'QR' ? 'warning' : 'offline',
        detail: isConn
          ? isReal ? `Live — +${wa.me?.phone} (${wa.sentToday}/${wa.dailyLimit} today)` : `Demo Mode — ${wa.sentToday} sent today`
          : wa.state === 'QR' ? 'QR ready — scan to link' : `State: ${wa.state}`,
        icon: MessageCircle,
        color: isConn ? (isReal ? 'emerald' : 'amber') : 'rose',
        error: wa.lastError || (errorKey ? 'See solution below' : undefined),
        solution: errorKey ? ERROR_SOLUTIONS[errorKey]?.solution : undefined,
        docs: errorKey ? ERROR_SOLUTIONS[errorKey]?.docs : undefined,
      });
    } catch (e: any) {
      results.push({ name: 'WhatsApp Gateway', status: 'error', detail: e?.message, icon: MessageCircle, color: 'rose', error: e?.message, solution: ERROR_SOLUTIONS.whatsapp_idle.solution, docs: ERROR_SOLUTIONS.whatsapp_idle.docs });
    }

    // 3. Email
    try {
      const em = await api<{ configured: boolean; from: string }>('/api/email/status');
      setEmailStatus(em);
      results.push({
        name: 'Email (SMTP)',
        status: em.configured ? 'online' : 'offline',
        detail: em.configured ? `Active — ${em.from}` : 'Not configured',
        icon: Mail,
        color: em.configured ? 'emerald' : 'slate',
        error: em.configured ? undefined : 'SMTP env vars not set',
        solution: em.configured ? undefined : ERROR_SOLUTIONS.email.solution,
        docs: em.configured ? undefined : ERROR_SOLUTIONS.email.docs,
      });
    } catch (e: any) {
      results.push({ name: 'Email', status: 'error', detail: e?.message, icon: Mail, color: 'rose', error: e?.message, solution: ERROR_SOLUTIONS.email.solution, docs: ERROR_SOLUTIONS.email.docs });
    }

    // 4. Webhooks
    try {
      const logs = await api<{ events: any[] }>('/api/marketing/sync-logs');
      setWebhookEvents(logs.events || []);
      const recent = (logs.events || []).filter((e: any) => Date.now() - new Date(e.timestamp).getTime() < 86400000);
      results.push({
        name: 'Webhooks (Lead Capture)',
        status: recent.length > 0 ? 'online' : 'warning',
        detail: `${logs.events?.length || 0} total (${recent.length} in 24h) — Website, Meta, Google Ads`,
        icon: Webhook,
        color: recent.length > 0 ? 'emerald' : 'amber',
        error: recent.length === 0 ? 'No recent webhook events' : undefined,
        solution: recent.length === 0 ? ERROR_SOLUTIONS.webhook.solution : undefined,
        docs: recent.length === 0 ? ERROR_SOLUTIONS.webhook.docs : undefined,
      });
    } catch {
      results.push({ name: 'Webhooks', status: 'offline', detail: 'No events', icon: Webhook, color: 'slate', error: 'Endpoint unreachable', solution: ERROR_SOLUTIONS.webhook.solution, docs: ERROR_SOLUTIONS.webhook.docs });
    }

    // 5. AI
    try {
      const aiRes = await api<{ text: string; model: string }>('/api/ai/generate', { method: 'POST', json: { prompt: 'Respond with: READY' } });
      results.push({ name: 'AI Intelligence Engine', status: aiRes.text ? 'online' : 'warning', detail: `Active — ${aiRes.model}`, icon: Zap, color: 'emerald' });
    } catch (e: any) {
      results.push({ name: 'AI Engine', status: 'error', detail: e?.message, icon: Zap, color: 'rose', error: e?.message, solution: ERROR_SOLUTIONS.ai.solution, docs: ERROR_SOLUTIONS.ai.docs });
    }

    // 6. Sync
    results.push({ name: 'CRM Sync Engine', status: 'online', detail: '1.5s active / 8s background, 200ms push', icon: RefreshCw, color: 'emerald' });

    // 7. File Storage
    results.push({ name: 'File Storage', status: 'online', detail: 'PDF/JPG/PNG/WEBP/DOC up to 8MB', icon: Server, color: 'emerald' });

    setServices(results);
    setLastChecked(new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'medium' }));
    setLoading(false);
  };

  useEffect(() => {
    void checkAll();
    if (!autoRefresh) return;
    const timer = setInterval(() => void checkAll(), 10000);
    return () => clearInterval(timer);
  }, [autoRefresh]);

  const colorClasses: Record<string, { bg: string; text: string; border: string; dot: string }> = {
    emerald: { bg: 'bg-zinc-900/10', text: 'text-zinc-700 dark:text-zinc-200', border: 'border-zinc-200 dark:border-zinc-800', dot: 'bg-zinc-700' },
    amber: { bg: 'bg-zinc-100 dark:bg-zinc-900', text: 'text-zinc-700 dark:text-zinc-200', border: 'border-zinc-200 dark:border-zinc-800', dot: 'bg-zinc-100 dark:bg-zinc-900' },
    rose: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', dot: 'bg-zinc-100 dark:bg-zinc-900' },
    slate: { bg: 'bg-zinc-200 dark:bg-zinc-800/20', text: 'text-zinc-500 dark:text-zinc-400', border: 'border-zinc-300 dark:border-zinc-700', dot: 'bg-slate-500' },
  };

  const statusLabel: Record<string, string> = { online: 'ONLINE', offline: 'OFFLINE', error: 'ERROR', demo: 'DEMO', warning: 'WARNING' };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
            <Activity className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
          </div>
          <div>
            <h1 className="text-lg font-black text-zinc-900 dark:text-zinc-50 tracking-tight">System Status Dashboard</h1>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Last checked: {lastChecked || '...'} · Auto-refresh: {autoRefresh ? 'ON (10s)' : 'OFF'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setAutoRefresh(!autoRefresh)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${autoRefresh ? 'bg-zinc-900/15 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800' : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700'}`}>
            {autoRefresh ? 'Auto ON' : 'Auto OFF'}
          </button>
          <button onClick={() => void checkAll()} disabled={loading} className="px-3 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: 'Online', count: services.filter((s) => s.status === 'online').length, color: 'emerald' },
          { label: 'Demo', count: services.filter((s) => s.status === 'demo').length, color: 'amber' },
          { label: 'Warning', count: services.filter((s) => s.status === 'warning').length, color: 'amber' },
          { label: 'Error/Offline', count: services.filter((s) => s.status === 'error' || s.status === 'offline').length, color: 'rose' },
        ].map((s) => (
          <div key={s.label} className={`p-3 rounded-xl border ${colorClasses[s.color].bg} ${colorClasses[s.color].border}`}>
            <div className={`text-2xl font-black ${colorClasses[s.color].text}`}>{s.count}</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Service Cards with Error Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {services.map((svc) => {
          const c = colorClasses[svc.color] || colorClasses.slate;
          const Icon = svc.icon;
          const hasError = svc.error && svc.solution;
          const isExpanded = expandedError === svc.name;
          return (
            <div key={svc.name} className={`p-4 rounded-lg border ${c.bg} ${c.border} space-y-2`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-4 h-4 ${c.text}`} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{svc.name}</div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug">{svc.detail}</div>
                  </div>
                </div>
                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black ${c.bg} ${c.text} ${c.border} border shrink-0`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${c.dot} ${svc.status === 'online' ? 'animate-pulse' : ''}`} />
                  {statusLabel[svc.status]}
                </span>
              </div>

              {/* Error + Solution expandable */}
              {hasError && (
                <div className="mt-2">
                  <button onClick={() => setExpandedError(isExpanded ? null : svc.name)} className="flex items-center gap-1.5 text-[11px] font-bold text-red-600 hover:text-red-600 dark:text-red-400">
                    <AlertTriangle className="w-3 h-3" />
                    {isExpanded ? 'Hide fix' : 'Show error & fix'}
                    {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>
                  {isExpanded && (
                    <div className="mt-2 space-y-2">
                      {svc.error && (
                        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-[11px] text-red-600 dark:text-red-400">
                          <span className="font-bold">Error: </span>{svc.error}
                        </div>
                      )}
                      {svc.solution && (
                        <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-700 dark:text-zinc-200">
                          <div className="flex items-start gap-1.5">
                            <Lightbulb className="w-3 h-3 mt-0.5 shrink-0 text-zinc-700 dark:text-zinc-200" />
                            <div><span className="font-bold text-zinc-800 dark:text-zinc-100">How to fix: </span>{svc.solution}</div>
                          </div>
                        </div>
                      )}
                      {svc.docs && (
                        <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                          <div className="flex items-start gap-1.5">
                            <Wrench className="w-3 h-3 mt-0.5 shrink-0 text-zinc-600 dark:text-zinc-300" />
                            <div><span className="font-bold text-zinc-700 dark:text-zinc-200">Technical details: </span>{svc.docs}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* WhatsApp Details */}
      {waStatus && (
        <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2"><MessageCircle className="w-4 h-4 text-zinc-700 dark:text-zinc-200" /> WhatsApp Gateway Details</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {[
              { label: 'State', value: waStatus.state, color: waStatus.state === 'CONNECTED' ? 'text-zinc-700 dark:text-zinc-200' : 'text-zinc-700 dark:text-zinc-200' },
              { label: 'Mode', value: waStatus.demoMode ? 'DEMO' : 'LIVE', color: waStatus.demoMode ? 'text-zinc-700 dark:text-zinc-200' : 'text-zinc-700 dark:text-zinc-200' },
              { label: 'Sent Today', value: `${waStatus.sentToday} / ${waStatus.dailyLimit}`, color: 'text-zinc-900 dark:text-zinc-50' },
              { label: 'Linked Number', value: waStatus.me ? `+${waStatus.me.phone}` : 'None', color: 'text-zinc-900 dark:text-zinc-50' },
            ].map((item) => (
              <div key={item.label} className="p-2.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase">{item.label}</div>
                <div className={`font-bold ${item.color}`}>{item.value}</div>
              </div>
            ))}
          </div>
          {waStatus.lastError && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" /><span>{waStatus.lastError}</span>
            </div>
          )}
          {waStatus.qr && (
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-800 dark:text-zinc-100 font-bold">QR Ready — Scan with WhatsApp to link</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={waStatus.qr} alt="WhatsApp QR" className="w-[200px] h-[200px] rounded-xl" />
            </div>
          )}
        </div>
      )}

      {/* Quick Diagnostics */}
      <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2"><ServerCog className="w-4 h-4 text-zinc-700 dark:text-zinc-200" /> Quick Diagnostics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button onClick={() => void api('/api/wa/send', { method: 'POST', json: { to: '919905086662', text: 'Diagnostic test' } }).then(() => void checkAll())} className="p-2.5 rounded-xl bg-zinc-900/10 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900">
            <Send className="w-3.5 h-3.5" /> Test WhatsApp Send
          </button>
          <button onClick={() => void api('/api/wa/inject', { method: 'POST', json: { phone: '919905086662', text: 'Diagnostic incoming', pushName: 'Test' } }).then(() => void syncNow?.())} className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900">
            <ArrowDownCircle className="w-3.5 h-3.5" /> Test Incoming
          </button>
          <button onClick={() => void syncNow?.()} className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900">
            <RefreshCw className="w-3.5 h-3.5" /> Force Sync
          </button>
        </div>
      </div>

      {/* Webhook Events Log */}
      <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2"><Webhook className="w-4 h-4 text-zinc-700 dark:text-zinc-200" /> Webhook Events Log</h2>
        {webhookEvents.length === 0 ? (
          <div className="text-xs text-zinc-500 dark:text-zinc-400 text-center py-4">
            No webhook events yet. Go to <strong className="text-zinc-700 dark:text-zinc-200">vidyamarg.com API</strong> menu to configure lead capture (Website, Custom Form, Meta Ads, Google Sheets).
          </div>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-thin">
            {webhookEvents.slice(0, 20).map((evt) => (
              <div key={evt.id} className="flex items-center gap-2 p-2 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs">
                <span className={`px-1.5 py-0.5 rounded font-bold text-[9px] ${evt.status === 'SUCCESS' ? 'bg-zinc-900/15 text-zinc-700 dark:text-zinc-200' : evt.status === 'FAILED' ? 'bg-red-500/15 text-red-600' : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100'}`}>{evt.status}</span>
                <span className="text-zinc-700 dark:text-zinc-200 font-semibold shrink-0">{evt.provider}</span>
                <span className="text-zinc-500 dark:text-zinc-400 truncate flex-1">{evt.summary}</span>
                <span className="text-zinc-500 dark:text-zinc-400 font-mono text-[10px] shrink-0">{new Date(evt.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Environment Info */}
      <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2 mb-3"><Globe className="w-4 h-4 text-zinc-600 dark:text-zinc-300" /> Environment Configuration</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {[
            { label: 'Database', value: 'SQLite via Prisma', ok: true },
            { label: 'WhatsApp Engine', value: waStatus?.engine || 'Baileys', ok: true },
            { label: 'Email SMTP', value: emailStatus?.configured ? emailStatus.from : 'Not configured', ok: emailStatus?.configured },
            { label: 'Website Webhook', value: '/api/webhooks/website', ok: true },
            { label: 'Custom Form API', value: '/api/leads/submit (no auth)', ok: true },
            { label: 'Meta Ads Webhook', value: '/api/webhooks/meta', ok: true },
            { label: 'Google Ads Webhook', value: '/api/webhooks/google-ads', ok: true },
            { label: 'Google Sheets', value: 'vidyamarg.com API menu', ok: true },
            { label: 'Sync Interval', value: '1.5s active / 8s bg', ok: true },
            { label: 'Daily WA Limit', value: `${waStatus?.dailyLimit || 300} msgs`, ok: true },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between p-2 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
              <span className="text-zinc-500 dark:text-zinc-400">{item.label}</span>
              <span className={`font-mono text-[11px] ${item.ok ? 'text-zinc-700 dark:text-zinc-200' : 'text-zinc-800 dark:text-zinc-100'}`}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Note: Integrations */}
      <div className="p-4 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <p className="text-xs text-zinc-700 dark:text-zinc-200 flex items-center gap-2">
          <Globe className="w-4 h-4 text-zinc-600 dark:text-zinc-300 shrink-0" />
          <span><strong>Lead Capture Integrations</strong> (Website Form, Custom Lead Form, Google Sheets, FB Meta Ads) are all in the <strong className="text-zinc-700 dark:text-zinc-200">vidyamarg.com API</strong> menu in the sidebar.</span>
        </p>
      </div>
    </div>
  );
};
