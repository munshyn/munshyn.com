import type { Content } from '@/content/types';

function monthIndex(ym: string): number {
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
}

/** The four scannable facts under the résumé header. */
export function factChips(c: Pick<Content, 'roles' | 'skills' | 'profile'>, now = new Date()): string[] {
  const nowIndex = now.getFullYear() * 12 + now.getMonth();
  const starts = c.roles.map((r) => monthIndex(r.start));
  const ends = c.roles.map((r) => (r.end ? monthIndex(r.end) : nowIndex));
  const months = starts.length ? Math.max(...ends) - Math.min(...starts) : 0;
  const years = Math.round(months / 12);
  const core = c.skills.filter((s) => s.core).map((s) => s.name);
  return [`${years} yrs in fintech`, core.join(' · '), c.profile.location, 'Open to roles'];
}
