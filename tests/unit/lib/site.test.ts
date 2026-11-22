import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function load(value: string) {
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', value);
  vi.resetModules();
  return (await import('@/lib/site')).SITE_URL;
}

import { siteLabel } from '@/lib/site';

describe('siteLabel', () => {
  test('uses the host without protocol or www', () => {
    expect(siteLabel('https://www.husny.dev', 'Husny')).toBe('husny.dev');
    expect(siteLabel('https://folio.example.org', 'Husny')).toBe('folio.example.org');
  });
  test('falls back to the short name on localhost', () => {
    expect(siteLabel('http://localhost:3000', 'Husny')).toBe('husny.dev');
  });
});

describe('SITE_URL', () => {
  test('falls back to localhost when empty', async () => {
    expect(await load('')).toBe('http://localhost:3000');
  });
  test('strips a trailing slash', async () => {
    expect(await load('https://a.test/')).toBe('https://a.test');
  });
});
