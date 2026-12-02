import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { groupRoles, rangeLabel } from '@/components/resume/format';

describe('rangeLabel', () => {
  it('formats a closed range', () => {
    expect(rangeLabel('2023-09', '2026-05')).toBe('Sep 2023 to May 2026');
  });
  it('says Present when there is no end', () => {
    expect(rangeLabel('2025-01')).toBe('Jan 2025 to Present');
  });
});

describe('groupRoles', () => {
  it('groups the shipped roles into one company spanning both', () => {
    const g = groupRoles(content.roles);
    expect(g.length).toBe(1);
    expect(g[0].company).toBe('Clarity Techworks');
    expect(g[0].start).toBe('2023-09');
    expect(g[0].end).toBe('2026-05');
    expect(g[0].roles.length).toBe(2);
  });
  it('only merges consecutive roles at the same company', () => {
    const r = (company: string, start: string, end?: string) => ({ company, title: 't', start, end, highlights: [] });
    const g = groupRoles([r('A', '2025-01'), r('B', '2024-01', '2024-12'), r('A', '2023-01', '2023-12')]);
    expect(g.map((x) => x.company)).toEqual(['A', 'B', 'A']);
    expect(g[0].end).toBeUndefined();
  });
});
