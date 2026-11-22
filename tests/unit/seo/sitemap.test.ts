import { describe, expect, it } from 'vitest'
import sitemap from '@/app/sitemap'
import robots from '@/app/robots'
import { SITE_URL } from '@/lib/site'

describe('seo routes', () => {
  it('sitemap lists the landing and resume pages', () => {
    const urls = sitemap().map((e) => e.url)
    expect(urls).toEqual([`${SITE_URL}/`, `${SITE_URL}/resume`])
  })
  it('robots allows everything and points at the sitemap', () => {
    const r = robots()
    expect(r.rules).toMatchObject({ userAgent: '*', allow: '/' })
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`)
  })
})
