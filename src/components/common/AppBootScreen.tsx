'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { VMLogo } from './VMLogo';

export type BootPhase = 'starting' | 'session' | 'data' | 'ready' | 'error';

const PHASE_COPY: Record<BootPhase, string> = {
  starting: 'Starting Vidya Marg CRM…',
  session: 'Checking your session…',
  data: 'Loading leads, pipeline & workspace…',
  ready: 'Almost ready…',
  error: 'Could not load CRM data',
};

const PHASE_TARGET: Record<Exclude<BootPhase, 'error'>, number> = {
  starting: 28,
  session: 52,
  data: 88,
  ready: 100,
};

function dismissInlineSplash() {
  if (typeof document === 'undefined') return;
  document.getElementById('vm-boot-splash')?.remove();
  document.documentElement.classList.remove('vm-booting');
}

type AppBootScreenProps = {
  phase?: BootPhase;
  progress?: number;
  detail?: string;
  error?: string | null;
  onRetry?: () => void;
};

export function AppBootScreen({
  phase = 'starting',
  progress,
  detail,
  error = null,
  onRetry,
}: AppBootScreenProps) {
  const target = useMemo(() => {
    if (typeof progress === 'number') return Math.max(0, Math.min(100, progress));
    if (phase === 'error') return 100;
    return PHASE_TARGET[phase];
  }, [phase, progress]);

  const [shown, setShown] = useState(() => Math.max(8, Math.min(target, target - 6)));

  useEffect(() => {
    dismissInlineSplash();
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setShown((prev) => {
        const delta = target - prev;
        if (Math.abs(delta) < 0.35) return target;
        // Ease toward target — feels alive while waiting on network
        const step = delta * 0.12 + (delta > 0 ? 0.35 : -0.2);
        return prev + step;
      });
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [target]);

  // Soft crawl while stuck on a phase so wait time still feels active
  useEffect(() => {
    if (phase === 'error' || phase === 'ready') return;
    const id = window.setInterval(() => {
      setShown((prev) => {
        const ceiling = Math.min(target + 6, phase === 'data' ? 96 : target + 4);
        if (prev >= ceiling) return prev;
        return prev + 0.15;
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [phase, target]);

  const label = error ? PHASE_COPY.error : PHASE_COPY[phase];
  const pct = Math.round(Math.max(0, Math.min(100, shown)));

  return (
    <div
      className="min-h-screen w-full bg-[var(--vm-bg)] text-[var(--vm-text)] flex flex-col items-center justify-center px-6 relative overflow-hidden select-none"
      role="status"
      aria-live="polite"
      aria-busy={phase !== 'ready' && !error}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 40%, color-mix(in srgb, var(--vm-gray-400) 28%, transparent), transparent 70%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[320px] flex flex-col items-center text-center">
        <div className="vm-boot-logo mb-5">
          <VMLogo className="w-14 h-14" />
        </div>

        <h1 className="text-[22px] font-semibold tracking-tight text-[var(--vm-text)] text-balance">
          Vidya Marg CRM
        </h1>
        <p className="mt-1.5 text-[13px] text-[var(--vm-text-secondary)]">
          Admissions pipeline & partner workspace
        </p>

        <div className="mt-8 w-full space-y-2.5">
          <div className="h-1 w-full rounded-full bg-[var(--vm-gray-200)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--vm-text)] transition-[width] duration-150 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-3 text-[12px] tabular-nums">
            <span className="text-[var(--vm-text-secondary)] truncate text-left">
              {error || detail || label}
            </span>
            <span className="text-[var(--vm-text-tertiary)] shrink-0">{pct}%</span>
          </div>
        </div>

        {error && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 px-4 py-2 rounded-md bg-[var(--vm-text)] text-[var(--vm-btn-fg)] text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

export { dismissInlineSplash };
