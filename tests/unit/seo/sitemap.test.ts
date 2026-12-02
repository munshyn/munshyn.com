import { afterEach, describe, expect, it, vi } from 'vitest'
import sitemap from '@/app/sitemap'
import robots from '@/app/robots'
import { SITE_URL } from '@/lib/site'
import { content } from '@/content'

describe('seo routes', () => {
  afterEach(() => {
    content.features.play = false
  })
  it('sitemap lists the landing and resume pages, and leaves out /play while the town is closed', () => {
    content.features.play = false
    expect(sitemap().map((e) => e.url)).toEqual([`${SITE_URL}/`, `${SITE_URL}/resume`])
  })
  it('sitemap adds /play once the town opens', () => {
    content.features.play = true
    expect(sitemap().map((e) => e.url)).toEqual([`${SITE_URL}/`, `${SITE_URL}/resume`, `${SITE_URL}/play`])
  })
  it('robots allows everything and points at the sitemap', () => {
    const r = robots()
    expect(r.rules).toMatchObject({ userAgent: '*', allow: '/' })
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`)
  })
})

describe('/play while the town is closed', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.doUnmock('next/navigation')
    vi.resetModules()
  })
  it('redirects home', async () => {
    vi.stubEnv('NEXT_PUBLIC_E2E', '')
    const redirect = vi.fn(() => {
      throw new Error('NEXT_REDIRECT')
    })
    vi.resetModules()
    vi.doMock('next/navigation', () => ({ redirect }))
    vi.doMock('@/components/play/PlayClient', () => ({ PlayClient: () => null }))
    const { default: PlayPage } = await import('@/app/play/page')
    expect(() => PlayPage()).toThrow('NEXT_REDIRECT')
    expect(redirect).toHaveBeenCalledWith('/')
  })
  it('stays open for browser tests (NEXT_PUBLIC_E2E=1)', async () => {
    vi.stubEnv('NEXT_PUBLIC_E2E', '1')
    vi.resetModules()
    const { playIsOpen } = await import('@/lib/play')
    expect(playIsOpen()).toBe(true)
  })
})
