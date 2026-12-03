import { describe, expect, it, vi } from 'vitest'

vi.mock('next/font/google', () => ({
  Jersey_15: () => ({ variable: 'jersey' }),
  IBM_Plex_Mono: () => ({ variable: 'plex' }),
}))

const { metadata } = await import('@/app/layout')
import { OG_ALT, SITE_NAME, SITE_TITLE, pageMetadata } from '@/lib/seo'

describe('site title and link preview', () => {
  it('uses "Munshyn, Software developer" for the tab and the preview', () => {
    expect(SITE_TITLE).toBe('Munshyn, Software developer')
    expect(metadata.title).toEqual({ default: SITE_TITLE, template: '%s, Munshyn' })
    expect(metadata.openGraph).toMatchObject({ siteName: SITE_NAME, title: SITE_TITLE })
    expect(metadata.twitter).toMatchObject({ title: SITE_TITLE })
  })
  it('names other pages "<page>, Munshyn" and describes the preview picture', () => {
    const m = pageMetadata({ title: 'Play', path: '/play', description: 'd' })
    expect(m.openGraph).toMatchObject({ title: 'Play, Munshyn', images: [{ alt: OG_ALT }] })
  })
})
