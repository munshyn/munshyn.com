import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { factChips } from '@/components/resume/facts';

describe('factChips', () => {
  it('computes years in fintech from the shipped roles', () => {
    const chips = factChips(content, new Date('2026-12-02'));
    expect(chips[0]).toBe('3 yrs in fintech');
    expect(chips).toHaveLength(4);
    expect(chips[2]).toBe(content.profile.location);
    expect(chips[3]).toBe('Open to roles');
  });
  it('lists the core skills', () => {
    expect(factChips(content)[1]).toBe('React · React Native · Laravel · NestJS');
  });
  it('counts an open-ended role up to now', () => {
    const roles = [{ ...content.roles[0], end: undefined }, content.roles[1]];
    expect(factChips({ ...content, roles }, new Date('2027-09-01'))[0]).toBe('4 yrs in fintech');
  });
});
