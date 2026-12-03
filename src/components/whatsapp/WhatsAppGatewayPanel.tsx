'use client'

import React, { useState } from 'react';
import { useWhatsAppGateway } from '../../services/whatsappGateway';
import { useCRM } from '../../context/CRMContext';

/**
 * Real WhatsApp linking panel (replaces the old simulated QR).
 * Works with WhatsApp and WhatsApp Business apps: Settings > Linked devices > Link a device.
 */
export const WhatsAppGatewayPanel: React.FC = () => {
  const { status, online, error, connected, client } = useWhatsAppGateway();
  const { currentUser } = useCRM();
  const canLink = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const [phone, setPhone] = useState('');
  const [method, setMethod] = useState<'qr' | 'code'>('qr');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMsg('');
    try {
      await fn();
    } catch (e: any) {
      setMsg(e?.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const card = 'p-5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-4 text-zinc-800 dark:text-zinc-100';
  const btn = 'px-4 py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50';

  if (!online) {
    return (
      <div className={card}>
        <div className="text-sm font-bold text-zinc-800 dark:text-zinc-100">Gateway server not reachable</div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{error || 'Checking...'}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Check that the Node.js app is running in cPanel and that you opened the CRM on the same domain.
        </p>
      </div>
    );
  }

  // Connected
  if (connected) {
    return (
      <div className={card}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-zinc-700 dark:text-zinc-200">Connected - live WhatsApp</div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              {status.me?.name ? `${status.me.name} - ` : ''}+{status.me?.phone}
            </div>
          </div>
          <div className="text-right text-xs text-zinc-500 dark:text-zinc-400">
            Sent today: <b className="text-zinc-900 dark:text-zinc-50">{status.sentToday}</b> / {status.dailyLimit}
          </div>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Incoming and outgoing messages are saved on the server into the matching student's WhatsApp history, even when nobody is logged in. Unknown numbers become new leads (source: WhatsApp).
        </p>
        <div className="flex gap-2 flex-wrap">
          {canLink && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (window.confirm('Log out WhatsApp from this CRM? The phone will be unlinked.')) run(() => client.logout());
            }}
            className={`${btn} bg-red-500/20 text-red-600 border border-red-200`}
          >
            Log out / unlink
          </button>
          )}
        </div>
        {msg && <div className="text-xs text-red-600">{msg}</div>}
      </div>
    );
  }

  // Not connected
  if (!canLink) {
    return (
      <div className={card}>
        <div className="text-sm font-bold text-zinc-800 dark:text-zinc-100">WhatsApp is not linked</div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Ask an administrator to link the office WhatsApp number from this screen.</p>
      </div>
    );
  }

  // Admin: QR / pairing code
  return (
    <div className={card}>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMethod('qr')}
          className={`${btn} ${method === 'qr' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'text-zinc-500 dark:text-zinc-400'}`}
        >
          Link with QR
        </button>
        <button
          type="button"
          onClick={() => setMethod('code')}
          className={`${btn} ${method === 'code' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'text-zinc-500 dark:text-zinc-400'}`}
        >
          Link with phone number
        </button>
      </div>

      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        On the phone: WhatsApp / WhatsApp Business &gt; Settings &gt; <b>Linked devices</b> &gt; Link a device.
      </p>

      {status.state === 'LOGGED_OUT' && <div className="text-xs text-zinc-800 dark:text-zinc-100">Phone unlinked this session. Connect again.</div>}
      {(status.lastError || msg) && <div className="text-xs text-red-600">{msg || status.lastError}</div>}

      {method === 'qr' && (
        <div className="flex flex-col md:flex-row items-center gap-5">
          <div className="w-[260px] h-[260px] bg-white dark:bg-zinc-950 rounded-lg flex items-center justify-center shrink-0">
            {status.qr ? (
              <img src={status.qr} alt="WhatsApp link QR" className="w-[240px] h-[240px]" />
            ) : (
              <div className="text-xs text-zinc-500 dark:text-zinc-400 px-6 text-center">
                {status.state === 'CONNECTING' ? 'Starting WhatsApp... QR will appear here' : 'Click Connect to generate a QR'}
              </div>
            )}
          </div>
          <div className="space-y-3">
            <button
              type="button"
              disabled={busy || status.state === 'CONNECTING'}
              onClick={() => run(() => client.connect())}
              className={`${btn} bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white`}
            >
              {status.state === 'QR' ? 'Refresh QR' : status.state === 'CONNECTING' ? 'Connecting...' : 'Connect WhatsApp'}
            </button>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">QR refreshes automatically every ~20 seconds. Keep this screen open until it says Connected.</p>
          </div>
        </div>
      )}

      {method === 'code' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="WhatsApp number e.g. 99050 86662"
              className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-zinc-50"
            />
            <button
              type="button"
              disabled={busy || phone.replace(/\D/g, '').length < 10}
              onClick={() => run(() => client.pairWithPhone(phone))}
              className={`${btn} bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white`}
            >
              {busy ? 'Getting code...' : 'Get pairing code'}
            </button>
          </div>
          {status.pairingCode && (
            <div className="p-4 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
              <div className="text-3xl font-mono font-bold tracking-widest text-zinc-700 dark:text-zinc-200">{status.pairingCode}</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Phone &gt; Linked devices &gt; Link a device &gt; "Link with phone number instead" &gt; enter this code
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
