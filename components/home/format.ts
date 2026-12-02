const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** '2026-12' -> 'December 2026'. Falls back to the input if it is not YYYY-MM. */
export function monthLabel(ym: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(ym);
  if (!m) return ym;
  const name = MONTHS[Number(m[2]) - 1];
  return name ? `${name} ${m[1]}` : ym;
}
