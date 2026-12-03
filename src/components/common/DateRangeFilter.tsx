'use client';

import React, { useState, useMemo } from 'react';
import { Filter, Calendar } from 'lucide-react';
import type { Lead } from '@/types/crm';

export type DateRangeId = 'today' | 'yesterday' | 'month' | 'last_month' | 'last_30_days' | 'all' | 'custom';

interface Props {
  leads: Lead[];
  onFilterChange: (filteredLeads: Lead[]) => void;
  label?: string;
}

const PRESETS: { id: DateRangeId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'month', label: 'This Month' },
  { id: 'last_month', label: 'Last Month' },
  { id: 'last_30_days', label: '30 Days' },
  { id: 'all', label: 'All-Time' },
  { id: 'custom', label: 'Custom Range' },
];

export const DateRangeFilter: React.FC<Props> = ({ leads, onFilterChange, label = 'Date Range' }) => {
  const [range, setRange] = useState<DateRangeId>('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const filtered = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 86400000;
    const endOfYesterday = startOfToday - 1;
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59).getTime();
    const startOf30Days = startOfToday - 30 * 86400000;

    const customStartTime = customStart ? new Date(customStart).getTime() : 0;
    const customEndTime = customEnd ? new Date(customEnd).getTime() + 86400000 : Date.now();

    return leads.filter((lead) => {
      const leadTime = new Date(lead.createdAt).getTime();
      if (range === 'all') return true;
      if (range === 'today') return leadTime >= startOfToday;
      if (range === 'yesterday') return leadTime >= startOfYesterday && leadTime <= endOfYesterday;
      if (range === 'month') return leadTime >= startOfMonth;
      if (range === 'last_month') return leadTime >= startOfLastMonth && leadTime <= endOfLastMonth;
      if (range === 'last_30_days') return leadTime >= startOf30Days;
      if (range === 'custom') return leadTime >= customStartTime && leadTime <= customEndTime;
      return true;
    });
  }, [leads, range, customStart, customEnd]);

  React.useEffect(() => {
    onFilterChange(filtered);
  }, [filtered, onFilterChange]);

  return (
    <div className="bg-white dark:bg-zinc-950 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-2 text-xs">
      <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-semibold pr-2 border-r border-zinc-200 dark:border-zinc-800">
        <Filter className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
        <span>{label}:</span>
      </div>
      <div className="flex items-center bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 flex-wrap">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => setRange(p.id)}
            className={`px-2 py-1 rounded-md text-[11px] font-medium transition-all ${
              range === p.id ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-sm' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      {range === 'custom' && (
        <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-[11px]">
          <Calendar className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
          <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none text-[11px] w-28 [color-scheme:dark]" />
          <span className="text-zinc-500 dark:text-zinc-400">to</span>
          <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none text-[11px] w-28 [color-scheme:dark]" />
        </div>
      )}
      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono ml-1">{filtered.length} leads</span>
    </div>
  );
};
