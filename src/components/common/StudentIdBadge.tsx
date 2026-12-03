'use client'

import React, { useState } from 'react';
import { parseStudentId, standardizeStudentId } from '../../utils/studentIdGenerator';
import { Check, Copy } from 'lucide-react';

interface StudentIdBadgeProps {
  studentId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showBreakdown?: boolean;
  className?: string;
  copyable?: boolean;
}

export const StudentIdBadge: React.FC<StudentIdBadgeProps> = ({
  studentId,
  size = 'sm',
  showBreakdown = false,
  className = '',
  copyable = false,
}) => {
  const [copied, setCopied] = useState(false);
  const normalizedId = standardizeStudentId(studentId);
  const parts = parseStudentId(normalizedId);

  const sizeClasses = {
    xs: 'text-[10px] px-2 py-0.5',
    sm: 'text-xs px-2.5 py-0.5',
    md: 'text-xs px-3 py-1',
    lg: 'text-sm px-3.5 py-1.5 font-bold',
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(normalizedId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const isCenter = parts?.channel === 'C';
  const entityCode = parts ? (isCenter ? `VM${parts.unitNo}C` : `VM${parts.unitNo}P`) : '';

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      {/* Universal Single ID badge: VM01P260001 / VM01C260001 */}
      <span
        onClick={copyable ? handleCopy : undefined}
        className={`font-mono font-bold tracking-wide rounded-md border inline-flex items-center gap-1 shadow-sm transition-all select-all ${
          copyable ? 'cursor-pointer hover:scale-[1.02] active:scale-95' : ''
        } ${
          isCenter
            ? 'bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800'
            : 'bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
        } ${sizeClasses[size]}`}
        title={`Universal Student ID: ${normalizedId} (${isCenter ? 'Own Center' : 'B2B Partner'}: ${entityCode}) | Click to copy`}
      >
        <span>{normalizedId}</span>
        {copyable && (
          <span className="opacity-60 hover:opacity-100 ml-0.5">
            {copied ? <Check className="w-2.5 h-2.5 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-2.5 h-2.5" />}
          </span>
        )}
      </span>

      {/* Optional breakdown pill, only when explicitly requested and not duplicating table cell */}
      {showBreakdown && entityCode && (
        <span
          className={`font-mono text-[9px] font-semibold px-1.5 py-0.5 rounded border ${
            isCenter
              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
          }`}
          title={isCenter ? `Own Center: ${entityCode}` : `B2B Partner: ${entityCode}`}
        >
          {entityCode}
        </span>
      )}
    </div>
  );
};
