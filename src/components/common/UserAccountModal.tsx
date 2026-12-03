'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { LogOut, X, Building2, KeyRound, Check } from 'lucide-react';

export const UserAccountModal: React.FC = () => {
  const { currentUser, logout, centers, currentCenter, setCurrentCenter, changePassword, isUserAccountModalOpen, setIsUserAccountModalOpen } = useCRM();
  const [tab, setTab] = useState<'password' | 'branch'>('password');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isUserAccountModalOpen) return null;
  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (next.length < 8) return setMsg({ ok: false, text: 'New password must be at least 8 characters.' });
    if (next !== confirm) return setMsg({ ok: false, text: 'Passwords do not match.' });
    setBusy(true);
    const err = await changePassword(current, next);
    setBusy(false);
    if (err) return setMsg({ ok: false, text: err });
    setCurrent('');
    setNext('');
    setConfirm('');
    setMsg({ ok: true, text: 'Password changed.' });
  };

  const input = 'w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700/90 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-black">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">{currentUser.name}</h3>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                {currentUser.email} - {currentUser.role.replace('_', ' ')} - Branch {currentCenter.code}
              </div>
            </div>
          </div>
          <button onClick={() => setIsUserAccountModalOpen(false)} className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-1 p-3 border-b border-zinc-200 dark:border-zinc-800">
          <button onClick={() => setTab('password')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${tab === 'password' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'}`}>
            <KeyRound className="w-3.5 h-3.5" /> Change password
          </button>
          <button onClick={() => setTab('branch')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${tab === 'branch' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'}`}>
            <Building2 className="w-3.5 h-3.5" /> Branch
          </button>
        </div>

        <div className="p-5 overflow-y-auto">
          {tab === 'password' && (
            <form onSubmit={submit} className="space-y-3">
              <input type="password" autoComplete="current-password" placeholder="Current password" value={current} onChange={(e) => setCurrent(e.target.value)} className={input} required />
              <input type="password" autoComplete="new-password" placeholder="New password (min 8 characters)" value={next} onChange={(e) => setNext(e.target.value)} className={input} required />
              <input type="password" autoComplete="new-password" placeholder="Confirm new password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} required />
              {msg && <div className={`text-xs ${msg.ok ? 'text-zinc-700 dark:text-zinc-200' : 'text-red-600'}`}>{msg.text}</div>}
              <button type="submit" disabled={busy} className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold flex items-center gap-1.5 disabled:opacity-60">
                <Check className="w-4 h-4" /> {busy ? 'Saving...' : 'Update password'}
              </button>
            </form>
          )}

          {tab === 'branch' && (
            <div className="space-y-2">
              {!isAdmin && <p className="text-xs text-zinc-500 dark:text-zinc-400">You are working in {currentCenter.name}.</p>}
              {centers.map((c) => (
                <button
                  key={c.code}
                  disabled={!isAdmin}
                  onClick={() => setCurrentCenter(c)}
                  className={`w-full text-left p-3 rounded-xl border text-sm transition-colors ${
                    currentCenter.code === c.code ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50' : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black text-zinc-700 dark:text-zinc-200 hover:border-zinc-200 dark:border-zinc-800'
                  } disabled:opacity-60`}
                >
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">{c.code} - {c.city}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/80 flex justify-end">
          <button
            type="button"
            onClick={() => {
              void logout();
              setIsUserAccountModalOpen(false);
            }}
            className="px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-600 text-xs font-bold border border-red-200 flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
