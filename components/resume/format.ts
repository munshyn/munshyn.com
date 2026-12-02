import type { Role } from '@/content/types';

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

/** 'Sep 2023 to May 2026'; no end means ongoing. */
export function rangeLabel(start: string, end?: string): string {
  return `${monthLabel(start)} to ${monthLabel(end)}`;
}

export type RoleGroup = { company: string; start: string; end?: string; roles: Role[] };

/** Groups consecutive roles at the same company (input is newest-first). */
export function groupRoles(roles: Role[]): RoleGroup[] {
  const groups: RoleGroup[] = [];
  for (const r of roles) {
    const last = groups[groups.length - 1];
    if (last && last.company === r.company) {
      last.roles.push(r);
      last.start = r.start;
    } else {
      groups.push({ company: r.company, start: r.start, end: r.end, roles: [r] });
    }
  }
  return groups;
}

export const isRealUrl = (v?: string): v is string => !!v && !v.trim().startsWith('TODO');
