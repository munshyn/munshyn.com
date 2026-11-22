const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 'YYYY-MM' to 'Jan 2025'; no value means the role is ongoing. */
export function monthLabel(ym?: string): string {
  if (!ym) return 'Present';
  const [y, m] = ym.split('-');
  return `${MONTHS[Number(m) - 1] ?? ''} ${y}`.trim();
}

export function yearLabel(ym?: string): string {
  return ym ? ym.split('-')[0] : 'Present';
}

export const isRealUrl = (v?: string): v is string => !!v && !v.trim().startsWith('TODO');
