import { expect, test } from '@playwright/test'

for (const path of ['/', '/resume']) {
  test(`${path} emits complete canonical, open graph and twitter tags`, async ({ page }) => {
    await page.goto(path)
    const attr = (sel: string, name: string) => page.locator(sel).first().getAttribute(name)
    const canonical = await attr('link[rel="canonical"]', 'href')
    expect(new URL(canonical!).pathname).toBe(path)
    expect(new URL((await attr('meta[property="og:url"]', 'content'))!).pathname).toBe(path)
    for (const p of ['og:title', 'og:description', 'og:site_name', 'og:type']) {
      expect(await attr(`meta[property="${p}"]`, 'content'), p).toBeTruthy()
    }
    expect(await attr('meta[property="og:image"]', 'content')).toMatch(/\/opengraph-image(\?.*)?$/)
    expect(await attr('meta[property="og:image:width"]', 'content')).toBe('1200')
    expect(await attr('meta[property="og:image:height"]', 'content')).toBe('630')
    expect(await attr('meta[name="twitter:card"]', 'content')).toBe('summary_large_image')
  })
}
