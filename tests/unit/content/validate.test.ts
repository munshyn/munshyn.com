import { describe, expect, test } from 'vitest';
import { validateContent } from '@/content/validate';
import type { Content } from '@/content/types';

const core = (name: string, group: 'frontend' | 'mobile' | 'backend') => ({
  name,
  group,
  color: '#3FB8C9',
  core: true,
  years: 3,
});
const make = (): Content => ({
  profile: { name: 'A B', shortName: 'A', role: 'Dev', headline: 'h', pitch: 'p', intro: 'i', openTo: 'o', howIWork: ['w'], location: 'JB', languages: ['English'] },
  roles: [
    { company: 'C', title: 'T', start: '2025-01', end: '2026-05', highlights: ['x'] },
    { company: 'C', title: 'J', start: '2023-09', end: '2024-12', highlights: ['y'] },
  ],
  projects: [],
  ai: [],
  skills: [core('React', 'frontend'), core('React Native', 'mobile'), core('Laravel', 'backend'), core('NestJS', 'backend')],
  education: [{ school: 'S', degree: 'D', start: '2019', end: '2023', grade: 'CGPA 3.97' }],
  achievements: [],
  media: [],
  cats: [],
  contact: { email: 'a@b.co', linkedin: 'https://example.com' },
  features: { play: false },
  stories: [],
  now: { updated: '2026-12', items: [] },
});

describe('validateContent', () => {
  test('returns no errors for a valid fixture', () => {
    expect(validateContent(make())).toEqual([]);
  });
  test('flags any string containing TODO anywhere (deep)', () => {
    const c = make();
    c.profile.pitch = 'TODO x';
    expect(validateContent(c).some((e) => e.includes('profile.pitch'))).toBe(true);
  });
  test('requires the core four skills', () => {
    const c = make();
    c.skills = c.skills.filter((s) => s.name !== 'NestJS');
    expect(validateContent(c).some((e) => e.includes('NestJS'))).toBe(true);
  });
  test('rejects phone-number-like strings', () => {
    const c = make();
    c.profile.intro = 'call +60 12-345 6789';
    expect(validateContent(c).length).toBeGreaterThan(0);
  });
  test('ignores URLs and paths when checking for phone numbers', () => {
    const c = make();
    c.contact.resumeUrl = '/husny-resume-2026-11-22.pdf';
    c.profile.intro = 'https://player.vimeo.com/video/123456789012';
    expect(validateContent(c).filter((e) => e.includes('phone'))).toEqual([]);
    c.profile.intro = 'call +60 12-345 6789';
    expect(validateContent(c).some((e) => e.includes('phone'))).toBe(true);
  });
  test('rejects an empty cat name', () => {
    const c = make();
    c.cats = [{ name: '  ' }];
    expect(validateContent(c).some((e) => e.includes('cats[0].name'))).toBe(true);
  });
  test('rejects a bad cat coat hex', () => {
    const c = make();
    const coat = { base: '#B8BEC2', light: '#CDD2D5', stripe: '#4B4F57', muzzle: '#E4E6E3', eyes: 'amber', collar: '#15121C' };
    c.cats = [{ name: 'Z', coat }];
    expect(validateContent(c).some((e) => e.includes('cats[0].coat.eyes'))).toBe(true);
  });
  test('requires roles sorted newest first', () => {
    const c = make();
    c.roles.reverse();
    expect(validateContent(c).some((e) => e.includes('roles'))).toBe(true);
  });
  test('requires skill colors to be 6-digit hex', () => {
    const c = make();
    c.skills[0].color = 'red';
    expect(validateContent(c).some((e) => e.includes('color'))).toBe(true);
  });
  test('flags empty story fields', () => {
    const c = make();
    c.stories = [{ title: 'T', problem: '', did: 'd', result: 'r', stack: ['x'] }];
    expect(validateContent(c)).toContain('stories[0].problem: must not be empty');
  });
  test('allows at most 12 featured skills', () => {
    const c = make();
    const extra = Array.from({ length: 13 }, (_, i) => ({
      name: `S${i}`,
      group: 'tools' as const,
      color: '#3FB8C9',
      featured: true as const,
    }));
    c.skills = [...c.skills, ...extra];
    expect(validateContent(c)).toContain('skills: at most 12 featured');
  });
  test('now.updated must be YYYY-MM', () => {
    const c = make();
    c.now.updated = '2026-1';
    expect(validateContent(c)).toContain('now.updated: must be YYYY-MM');
  });
});
