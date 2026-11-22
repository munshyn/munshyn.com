import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Contrast is measured at the resting state: skip the entrance animation (it is covered in landing.spec.ts).
test.use({ reducedMotion: 'reduce' })

for (const vp of [
  { width: 1280, height: 800 },
  { width: 375, height: 812 },
]) {
  test(`landing has no color-contrast violations at ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp)
    await page.goto('/')
    const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze()
    expect(results.violations).toEqual([])
  })

  // axe reports gradient backgrounds as "incomplete" rather than pass/fail, so also measure
  // the real rendered background behind each cream text block (text hidden, lightest pixel).
  test(`cream copy keeps 4.5:1 against the lightest sky pixel at ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp)
    await page.goto('/')
    await page.addStyleTag({
      content: '.topnav, .topnav *, .landing-copy, .landing-copy * { color: transparent !important; text-shadow: none !important; }',
    })
    const selectors = ['.topnav > span:first-child', '.topnav-links', '.landing-hello', '.landing-name', '.landing-pitch']
    for (const sel of selectors) {
      const loc = page.locator(sel)
      if ((await loc.count()) === 0 || !(await loc.first().isVisible())) continue
      const png = (await loc.first().screenshot()).toString('base64')
      const ratio = await page.evaluate(async (b64) => {
        const img = new Image()
        img.src = `data:image/png;base64,${b64}`
        await img.decode()
        const c = document.createElement('canvas')
        c.width = img.width
        c.height = img.height
        const ctx = c.getContext('2d')!
        ctx.drawImage(img, 0, 0)
        const d = ctx.getImageData(0, 0, c.width, c.height).data
        const lin = (v: number) => {
          const s = v / 255
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
        }
        // 99th percentile, so the 4px decorative stars do not dominate the measurement.
        const lums: number[] = []
        for (let i = 0; i < d.length; i += 4) {
          lums.push(0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]))
        }
        lums.sort((a, b) => a - b)
        const max = lums[Math.floor(lums.length * 0.99)]
        const cream = 0.2126 * lin(243) + 0.7152 * lin(233) + 0.0722 * lin(210)
        return (cream + 0.05) / (max + 0.05)
      }, png)
      console.log(`contrast ${vp.width} ${sel}: ${ratio.toFixed(2)}`)
      expect(ratio, sel).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test('nav Projects link tap target is at least 24px tall', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  const box = await page.getByRole('link', { name: 'Projects' }).boundingBox()
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(24)
})

test('clouds are hidden on narrow screens where copy fills the sky', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const clouds = page.locator('.sky-cloud')
  expect(await clouds.count()).toBe(2)
  await expect(clouds.nth(0)).toBeHidden()
  await expect(clouds.nth(1)).toBeHidden()
})
