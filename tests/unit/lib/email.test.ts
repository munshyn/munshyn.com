import { describe, expect, it } from 'vitest';
import { encodeEmail } from '@/lib/email';

describe('encodeEmail', () => {
  it('encodes every character as a decimal entity', () => {
    expect(encodeEmail('a@b.c')).toBe('&#97;&#64;&#98;&#46;&#99;');
  });
});
