'use client';

import { AlertCircle, Check, CheckCheck, Clock3 } from 'lucide-react';

export function messageStatusLabel(status?: string): string {
  switch ((status || 'sent').toLowerCase()) {
    case 'pending':
      return 'Sending';
    case 'failed':
      return 'Failed';
    case 'delivered':
      return 'Delivered';
    case 'read':
      return 'Read';
    default:
      return 'Sent';
  }
}

export function MessageTicks({ status, className = '' }: { status?: string; className?: string }) {
  const s = (status || 'sent').toLowerCase();
  const label = messageStatusLabel(s);

  const icon =
    s === 'failed' ? (
      <AlertCircle className={`w-3 h-3 text-red-600 ${className}`} />
    ) : s === 'pending' ? (
      <Clock3 className={`w-3 h-3 text-zinc-500 dark:text-zinc-400 ${className}`} />
    ) : s === 'read' ? (
      <CheckCheck className={`w-3 h-3 text-zinc-600 dark:text-zinc-300 ${className}`} />
    ) : s === 'delivered' ? (
      <CheckCheck className={`w-3 h-3 text-zinc-600 dark:text-zinc-300 ${className}`} />
    ) : (
      <Check className={`w-3 h-3 text-zinc-600 dark:text-zinc-300 ${className}`} />
    );

  return (
    <span role="img" aria-label={label} title={label} className="inline-flex items-center">
      {icon}
    </span>
  );
}
