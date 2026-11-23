import { describe, expect, it, vi } from 'vitest'
import { metadata } from '@/app/resume/page'

describe('resume page metadata', () => {
  it('has its own og url, title and canonical', () => {
    expect(metadata.openGraph).toMatchObject({ url: '/resume', title: 'Résumé, Husny Musharraf' })
    expect(metadata.alternates?.canonical).toBe('/resume')
  })
})

describe('SITE_URL', () => {
  it('strips a trailing slash and is used by the sitemap', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.dev/')
    vi.resetModules()
    const { SITE_URL } = await import('@/lib/site')
    const { default: sitemap } = await import('@/app/sitemap')
    expect(SITE_URL).toBe('https://example.dev')
    expect(sitemap().map((e) => e.url)).toEqual(['https://example.dev/', 'https://example.dev/resume', 'https://example.dev/play'])
    vi.unstubAllEnvs()
  })
})
