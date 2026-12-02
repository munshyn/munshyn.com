import { describe, expect, it, vi } from 'vitest'

describe('SITE_URL', () => {
  it('strips a trailing slash and is used by the sitemap', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.dev/')
    vi.resetModules()
    const { SITE_URL } = await import('@/lib/site')
    const { default: sitemap } = await import('@/app/sitemap')
    expect(SITE_URL).toBe('https://example.dev')
    expect(sitemap().map((e) => e.url).slice(0, 1)).toEqual(['https://example.dev/'])
    vi.unstubAllEnvs()
  })
})
