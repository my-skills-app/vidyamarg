'use client'

import React, { useEffect, useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { VMLogo } from '../common/VMLogo';
import { dismissInlineSplash } from '../common/AppBootScreen';
import { Lock, Eye, EyeOff, LogIn, User } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login } = useCRM();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dismissInlineSplash();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const err = await login(identifier.trim(), password);
    if (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-50 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-28 w-[450px] h-[450px] bg-zinc-100 dark:bg-zinc-900 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-28 w-[450px] h-[450px] bg-zinc-900/10 rounded-full blur-[120px] pointer-events-none" />

      <form
        onSubmit={submit}
        className="w-full max-w-md bg-white dark:bg-zinc-950 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 sm:p-8 shadow-2xl relative z-10 space-y-5"
      >
        <div className="text-center space-y-2">
          <VMLogo className="w-16 h-16 mx-auto drop-shadow-[0_0_25px_rgba(245,158,11,0.3)]" />
          <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Vidya Marg CRM</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Sign in with Email, Username, Phone, User ID, or Partner ID.</p>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Email / Username / Phone / User ID / Partner ID</span>
          <div className="relative">
            <User className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
              placeholder="admin@vidyamarg.com  |  9876543210  |  USR-ADMIN-1  |  VM01P"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {['Email', 'Phone', 'User ID', 'Partner ID'].map((t) => (
              <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700/60">
                {t}
              </span>
            ))}
          </div>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Password</span>
          <div className="relative">
            <Lock className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
              placeholder="Your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:text-zinc-200"
              aria-label="Show or hide password"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </label>

        {error && <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}

        <button
          type="submit"
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-md bg-zinc-900 hover:bg-black text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-medium text-sm disabled:opacity-60 transition-colors"
        >
          <LogIn className="w-4 h-4" />
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
        <p className="text-[11px] text-center text-zinc-500 dark:text-zinc-400">Forgot your password? Ask an administrator to reset it.</p>
      </form>
    </div>
  );
};
