import type { Content } from './types';

const CORE_SKILLS = ['React', 'React Native', 'Laravel', 'NestJS'];
const PHONE = /\+?\d[\d\s-]{8,}/;
const HEX6 = /^#[0-9A-Fa-f]{6}$/;

function collectStrings(value: unknown, path: string, out: Array<[string, string]>): void {
  if (typeof value === 'string') {
    out.push([path, value]);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => collectStrings(v, `${path}[${i}]`, out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) collectStrings(v, path ? `${path}.${k}` : k, out);
  }
}

export function validateContent(c: Content): string[] {
  const errors: string[] = [];

  const strings: Array<[string, string]> = [];
  collectStrings(c, '', strings);
  for (const [path, s] of strings) {
    if (s.includes('TODO')) errors.push(`${path}: contains TODO`);
    if (!/^(https?:\/\/|\/)/.test(s) && PHONE.test(s)) errors.push(`${path}: looks like a phone number`);
  }

  for (const name of CORE_SKILLS) {
    const skill = c.skills.find((s) => s.name === name);
    if (!skill) errors.push(`skills: missing core skill ${name}`);
    else if (!skill.core) errors.push(`skills: ${name} must be core: true`);
  }

  c.skills.forEach((s, i) => {
    if (!HEX6.test(s.color)) errors.push(`skills[${i}].color: ${s.name} must be a 6-digit hex colour`);
  });

  if (c.skills.filter((s) => s.featured).length > 12) errors.push('skills: at most 12 featured');

  c.stories.forEach((story, i) => {
    for (const field of ['title', 'problem', 'did', 'result'] as const) {
      if (!story[field].trim()) errors.push(`stories[${i}].${field}: must not be empty`);
    }
  });

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(c.now.updated)) errors.push('now.updated: must be YYYY-MM');

  c.cats.forEach((cat, i) => {
    if (!cat.name.trim()) errors.push(`cats[${i}].name: must not be empty`);
    if (cat.coat) {
      for (const [k, v] of Object.entries(cat.coat)) {
        if (!HEX6.test(v)) errors.push(`cats[${i}].coat.${k}: must be a 6-digit hex colour`);
      }
    }
  });

  for (let i = 1; i < c.roles.length; i++) {
    if (c.roles[i].start > c.roles[i - 1].start) errors.push(`roles[${i}]: roles must be sorted newest first`);
  }

  return errors;
}
