/**
 * Distinct multi-hue chart palette (theme-aware via CSS vars).
 * Each series must read as a different color — not grayscale.
 */
export const CHART_COLORS = [
  'var(--vm-chart-1)',
  'var(--vm-chart-2)',
  'var(--vm-chart-3)',
  'var(--vm-chart-4)',
  'var(--vm-chart-5)',
  'var(--vm-chart-6)',
  'var(--vm-chart-7)',
  'var(--vm-chart-8)',
] as const;

export const CHART_PRIMARY = 'var(--vm-chart-primary)';
export const CHART_SECONDARY = 'var(--vm-chart-secondary)';

/** Stage funnel: one clear hue per stage so bars are easy to tell apart */
export const STAGE_CHART_COLORS: Record<string, string> = {
  NEW: 'var(--vm-chart-1)',
  CONTACTED: 'var(--vm-chart-2)',
  COUNSELLING: 'var(--vm-chart-3)',
  APPLICATION_STARTED: 'var(--vm-chart-4)',
  DOCUMENT_VERIFICATION: 'var(--vm-chart-5)',
  FEE_PENDING: 'var(--vm-chart-6)',
  ADMISSION_CONFIRMED: 'var(--vm-chart-7)',
};

export function chartColorAt(index: number): string {
  return CHART_COLORS[index % CHART_COLORS.length];
}
