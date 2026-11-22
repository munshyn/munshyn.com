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

  test.runIf(isRelease)('NEXT_PUBLIC_SITE_URL is set to a real https URL', () => {
    const raw = process.env.NEXT_PUBLIC_SITE_URL;
    expect(
      raw?.startsWith('https://'),
      'Set NEXT_PUBLIC_SITE_URL to your production https URL (for example https://your-domain.tld); otherwise canonicals fall back to localhost.',
    ).toBe(true);
    let host = '';
    try {
      host = new URL(raw as string).hostname.replace(/^www\./, '');
    } catch {
      expect.fail(`NEXT_PUBLIC_SITE_URL "${raw}" is not a valid URL. Set it to your real https domain.`);
    }
    expect(
      ['example.com', 'your-domain.tld', 'localhost', '127.0.0.1', '[::1]', '::1'].includes(host),
      `NEXT_PUBLIC_SITE_URL host "${host}" is a placeholder. Set it to your real domain.`,
    ).toBe(false);
  });
});
