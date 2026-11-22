import { describe, expect, test } from 'vitest';
import { content } from '@/content';
import { validateContent } from '@/content/validate';

const isRelease = process.env.VERCEL_ENV === 'production' || process.env.RELEASE === '1';

describe('content release checks', () => {
  test('content has no non-TODO errors', () => {
    expect(validateContent(content).filter((e) => !e.includes('contains TODO'))).toEqual([]);
  });

  test.runIf(isRelease)('content has no release errors', () => {
    expect(validateContent(content)).toEqual([]);
  });
});
