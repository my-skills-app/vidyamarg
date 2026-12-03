'use client'

import React, { useState } from 'react';
import { PieChart as PieIcon, Info } from 'lucide-react';
import { CHART_COLORS } from '@/lib/chartPalette';

export interface PieChartDataPoint {
  label: string;
  value: number;
  color?: string;
  subtext?: string;
}

interface PieChartCardProps {
  title: string;
  subtitle?: string;
  data: PieChartDataPoint[];
  donut?: boolean;
  centerLabel?: string;
  centerValue?: string | number;
  height?: number;
  className?: string;
}

const DEFAULT_COLORS = [...CHART_COLORS];

export const PieChartCard: React.FC<PieChartCardProps> = ({
  title,
  subtitle,
  data,
  donut = true,
  centerLabel,
  centerValue,
  height = 260,
  className = '',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const validData = data.filter((d) => d.value > 0);
  const total = validData.reduce((acc, curr) => acc + curr.value, 0);

  // SVG parameters
  const size = 220;
  const radius = donut ? 85 : 95;
  const innerRadius = donut ? 52 : 0;
  const center = size / 2;

  // Build slices using trigonometry
  let cumulativeAngle = -Math.PI / 2; // Start from top 12 o'clock

  const slices = validData.map((item, idx) => {
    const fraction = total > 0 ? item.value / total : 0;
    const angle = fraction * 2 * Math.PI;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle = endAngle;

    const isHovered = hoveredIdx === idx;
    const r = isHovered ? radius + 5 : radius;
    const ir = donut ? (isHovered ? innerRadius - 2 : innerRadius) : 0;

    // Outer arc coordinates
    const x1 = center + r * Math.cos(startAngle);
    const y1 = center + r * Math.sin(startAngle);
    const x2 = center + r * Math.cos(endAngle);
    const y2 = center + r * Math.sin(endAngle);

    // Inner arc coordinates
    const x3 = center + ir * Math.cos(endAngle);
    const y3 = center + ir * Math.sin(endAngle);
    const x4 = center + ir * Math.cos(startAngle);
    const y4 = center + ir * Math.sin(startAngle);

    const largeArcFlag = angle > Math.PI ? 1 : 0;

    let pathD = '';
    if (fraction >= 0.999) {
      // Full circle edge case
      pathD = donut
        ? `M ${center} ${center - r} A ${r} ${r} 0 1 1 ${center - 0.001} ${center - r} M ${center} ${center - ir} A ${ir} ${ir} 0 1 0 ${center - 0.001} ${center - ir} Z`
        : `M ${center} ${center - r} A ${r} ${r} 0 1 1 ${center - 0.001} ${center - r} Z`;
    } else {
      pathD = donut
        ? `M ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${x3} ${y3} A ${ir} ${ir} 0 ${largeArcFlag} 0 ${x4} ${y4} Z`
        : `M ${center} ${center} L ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
    }

    const color = item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
    const percentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0';

    return {
      ...item,
      color,
      pathD,
      percentage,
      fraction,
      midAngle: (startAngle + endAngle) / 2,
    };
  });

  return (
    <div
      className={`p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md flex flex-col justify-between transition-all hover:border-zinc-200 dark:border-zinc-800 ${className}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900 dark:text-zinc-50">
            <PieIcon className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>{title}</span>
          </div>
          {subtitle && <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>}
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono">
          Total: {total.toLocaleString()}
        </span>
      </div>

      {/* Main Chart Area */}
      {validData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-xs text-zinc-500 dark:text-zinc-400">
          No data available for the selected filters
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-4 my-auto py-2">
          {/* SVG Pie Chart */}
          <div className="relative shrink-0 flex items-center justify-center">
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="drop-shadow-lg overflow-visible"
            >
              {slices.map((slice, idx) => (
                <path
                  key={idx}
                  d={slice.pathD}
                  fill={slice.color}
                  stroke="var(--vm-surface)"
                  strokeWidth="2"
                  className="transition-all duration-200 cursor-pointer hover:opacity-90"
                  style={{
                    filter: hoveredIdx === idx ? 'brightness(1.12)' : undefined,
                  }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              ))}
            </svg>

            {/* Donut Center Display */}
            {donut && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
                {hoveredIdx !== null ? (
                  <>
                    <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider truncate max-w-[90px]">
                      {slices[hoveredIdx]?.label}
                    </span>
                    <span className="text-base font-black text-zinc-900 dark:text-zinc-50 leading-tight">
                      {slices[hoveredIdx]?.value}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 font-mono">
                      {slices[hoveredIdx]?.percentage}%
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      {centerLabel || 'Total'}
                    </span>
                    <span className="text-base font-black text-zinc-900 dark:text-zinc-50 leading-tight">
                      {centerValue !== undefined ? centerValue : total}
                    </span>
                    <span className="text-[9px] text-zinc-500 dark:text-zinc-400">
                      {validData.length} categories
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Slices Legend List */}
          <div className="w-full flex-1 max-h-48 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
            {slices.map((slice, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setHoveredIdx(hoveredIdx === idx ? null : idx)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`w-full flex items-center justify-between p-1.5 rounded-lg text-left transition-colors text-xs border ${
                    isHovered
                      ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 shadow-sm'
                      : 'bg-zinc-50 dark:bg-black/40 border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 pr-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="text-zinc-800 dark:text-zinc-100 font-medium truncate text-[11px]" title={slice.label}>
                      {slice.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-right font-mono">
                    <span className="text-zinc-900 dark:text-zinc-50 font-bold text-[11px]">{slice.value}</span>
                    <span className="text-zinc-500 dark:text-zinc-400 text-[10px] w-10 text-right">
                      {slice.percentage}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Insight */}
      {hoveredIdx !== null && slices[hoveredIdx]?.subtext && (
        <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5 animate-in fade-in duration-100">
          <Info className="w-3 h-3 text-zinc-700 dark:text-zinc-200 shrink-0" />
          <span className="truncate">{slices[hoveredIdx].subtext}</span>
        </div>
      )}
    </div>
  );
};
