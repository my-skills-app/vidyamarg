'use client'

import React, { useState } from 'react';
import { BarChart3, TrendingUp, Info } from 'lucide-react';
import { CHART_PRIMARY, CHART_SECONDARY } from '@/lib/chartPalette';

export interface BarGraphItem {
  label: string;
  value: number;
  secondaryValue?: number;
  secondaryLabel?: string;
  color?: string;
  secondaryColor?: string;
  subtext?: string;
}

interface BarGraphCardProps {
  title: string;
  subtitle?: string;
  items: BarGraphItem[];
  primaryLabel?: string;
  secondaryLabel?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  height?: number;
  horizontal?: boolean;
  className?: string;
}

export const BarGraphCard: React.FC<BarGraphCardProps> = ({
  title,
  subtitle,
  items,
  primaryLabel = 'Leads',
  secondaryLabel = 'Admissions',
  valuePrefix = '',
  valueSuffix = '',
  height = 240,
  horizontal = false,
  className = '',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [sortDesc, setSortDesc] = useState(false);

  const displayItems = sortDesc
    ? [...items].sort((a, b) => b.value - a.value)
    : items;

  const hasSecondary = items.some((i) => i.secondaryValue !== undefined);

  // Maximum value for scaling
  const maxValue = Math.max(
    ...displayItems.map((i) => Math.max(i.value, i.secondaryValue || 0)),
    1
  );

  // Y-axis tick marks
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * maxValue));

  return (
    <div
      className={`p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md flex flex-col justify-between transition-all hover:border-zinc-200 dark:border-zinc-800 ${className}`}
    >
      {/* Card Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900 dark:text-zinc-50">
            <BarChart3 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>{title}</span>
          </div>
          {subtitle && <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>}
        </div>

        {/* Legend / Controls */}
        <div className="flex items-center gap-2">
          {hasSecondary && (
            <div className="flex items-center gap-2 text-[10px] text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: CHART_PRIMARY }} />
                <span>{primaryLabel}</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: CHART_SECONDARY }} />
                <span>{secondaryLabel}</span>
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSortDesc(!sortDesc)}
            className="text-[10px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-200 dark:bg-zinc-800 transition-colors"
            title="Toggle sort order"
          >
            {sortDesc ? 'Sorted ↓' : 'Default'}
          </button>
        </div>
      </div>

      {/* Main Chart Area */}
      {displayItems.length === 0 ? (
        <div className="h-44 flex items-center justify-center text-xs text-zinc-500 dark:text-zinc-400">
          No data available for the selected filters
        </div>
      ) : horizontal ? (
        /* Horizontal Bars Layout */
        <div className="space-y-2.5 py-1">
          {displayItems.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            const primaryWidth = `${Math.max(4, (item.value / maxValue) * 100)}%`;
            const secondaryWidth = item.secondaryValue !== undefined
              ? `${Math.max(2, (item.secondaryValue / maxValue) * 100)}%`
              : null;

            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                  isHovered ? 'bg-zinc-100 dark:bg-zinc-900 shadow-sm ring-1 ring-slate-700' : 'bg-white dark:bg-zinc-950'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-zinc-800 dark:text-zinc-100 font-semibold truncate max-w-[180px]">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-zinc-700 dark:text-zinc-200 font-bold">
                      {valuePrefix}
                      {item.value}
                      {valueSuffix}
                    </span>
                    {item.secondaryValue !== undefined && (
                      <span className="text-zinc-700 dark:text-zinc-200 font-bold">
                        ({valuePrefix}
                        {item.secondaryValue}
                        {valueSuffix})
                      </span>
                    )}
                  </div>
                </div>

                {/* Bar tracks */}
                <div className="space-y-1">
                  <div className="w-full bg-zinc-100 dark:bg-zinc-900 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: primaryWidth,
                        backgroundColor: item.color || CHART_PRIMARY,
                      }}
                    />
                  </div>
                  {secondaryWidth && (
                    <div className="w-full bg-zinc-100 dark:bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: secondaryWidth,
                          backgroundColor: item.secondaryColor || CHART_SECONDARY,
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Vertical Column Graph Layout */
        <div className="py-2">
          {/* Chart Viewport with Gridlines */}
          <div className="relative h-44 flex items-end gap-1.5 sm:gap-2 px-1 pt-6 pb-2 border-b border-zinc-200 dark:border-zinc-800">
            {/* Background horizontal grid lines */}
            <div className="absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between pointer-events-none opacity-20">
              <div className="border-b border-dashed border-zinc-200 dark:border-zinc-800 w-full" />
              <div className="border-b border-dashed border-zinc-200 dark:border-zinc-800 w-full" />
              <div className="border-b border-dashed border-zinc-200 dark:border-zinc-800 w-full" />
            </div>

            {displayItems.map((item, idx) => {
              const isHovered = hoveredIdx === idx;
              const primaryHeight = Math.max(8, (item.value / maxValue) * 120);
              const secondaryHeight = item.secondaryValue !== undefined
                ? Math.max(4, (item.secondaryValue / maxValue) * 120)
                : null;

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {/* Tooltip on hover */}
                  {isHovered && (
                    <div className="absolute -top-12 z-20 px-2 py-1 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 shadow-xl text-center whitespace-nowrap pointer-events-none">
                      <div className="text-[10px] font-bold text-zinc-900 dark:text-zinc-50">{item.label}</div>
                      <div className="text-[9px] font-mono text-zinc-700 dark:text-zinc-200">
                        {primaryLabel}: {item.value}
                        {item.secondaryValue !== undefined && ` | ${secondaryLabel}: ${item.secondaryValue}`}
                      </div>
                    </div>
                  )}

                  {/* Columns */}
                  <div className="flex items-end gap-0.5 sm:gap-1 w-full justify-center">
                    {/* Primary Bar */}
                    <div
                      className={`w-3 sm:w-5 rounded-t-md transition-all duration-300 relative ${
                        isHovered ? 'brightness-110' : ''
                      }`}
                      style={{
                        height: `${primaryHeight}px`,
                        backgroundColor: item.color || CHART_PRIMARY,
                      }}
                    >
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-zinc-700 dark:text-zinc-200 opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.value}
                      </span>
                    </div>

                    {/* Secondary Bar */}
                    {secondaryHeight !== null && (
                      <div
                        className={`w-2.5 sm:w-4 rounded-t-md transition-all duration-300 relative ${
                          isHovered ? 'brightness-110' : ''
                        }`}
                        style={{
                          height: `${secondaryHeight}px`,
                          backgroundColor: item.secondaryColor || CHART_SECONDARY,
                        }}
                      >
                        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[8px] font-mono font-bold text-zinc-700 dark:text-zinc-200 opacity-0 group-hover:opacity-100 transition-opacity">
                          {item.secondaryValue}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* X-axis labels */}
          <div className="flex gap-1.5 sm:gap-2 px-1 pt-1.5 text-center">
            {displayItems.map((item, idx) => (
              <div
                key={idx}
                className="flex-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400 truncate"
                title={item.label}
              >
                {item.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer Info / Selected Insight */}
      {hoveredIdx !== null && displayItems[hoveredIdx]?.subtext ? (
        <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
          <Info className="w-3 h-3 text-zinc-700 dark:text-zinc-200 shrink-0" />
          <span className="truncate">{displayItems[hoveredIdx].subtext}</span>
        </div>
      ) : (
        <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400">
          <span>Max Benchmark: {maxValue.toLocaleString()}</span>
          <span className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
            <TrendingUp className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
            Top: {displayItems[0]?.label || 'N/A'} ({displayItems[0]?.value || 0})
          </span>
        </div>
      )}
    </div>
  );
};
