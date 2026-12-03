import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Contrast is measured at the resting state: skip the entrance animation (it is covered in landing.spec.ts).
test.use({ reducedMotion: 'reduce' })

for (const vp of [
  { width: 1280, height: 800 },
  { width: 375, height: 812 },
  { width: 1366, height: 650 },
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
      content:
        '.topnav, .topnav *, .landing-copy, .landing-copy * { color: transparent !important; text-shadow: none !important; }',
    })
    const CREAM: [number, number, number] = [243, 233, 210]
    const LANTERN: [number, number, number] = [255, 211, 78]
    const selectors: [string, [number, number, number]][] = [
      ['.topnav > span:first-child', CREAM],
      ['.topnav-links', CREAM],
      ['.landing-hello', CREAM],
      ['.landing-name', CREAM],
      ['.landing-role', LANTERN],
      ['.landing-pitch', CREAM],
    ]
    for (const [sel, fg] of selectors) {
      const loc = page.locator(sel)
      if ((await loc.count()) === 0 || !(await loc.first().isVisible())) continue
      const png = (await loc.first().screenshot()).toString('base64')
      const ratio = await page.evaluate(
        async ([b64, fg]) => {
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
          const text = 0.2126 * lin(fg[0]) + 0.7152 * lin(fg[1]) + 0.0722 * lin(fg[2])
          return (text + 0.05) / (max + 0.05)
        },
        [png, fg] as [string, number[]],
      )
      console.log(`contrast ${vp.width} ${sel}: ${ratio.toFixed(2)}`)
      expect(ratio, sel).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test('nav Projects link tap target is at least 24px tall', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  const box = await page.locator('.topnav').getByRole('link', { name: 'Projects' }).boundingBox()
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(24)
})

// Clouds drift, so this runs with motion on (the contrast tests above measure the resting state).
test.describe('cloud drift', () => {
  test.use({ reducedMotion: 'no-preference' })
  for (const vp of [
    { width: 1280, height: 800 },
    { width: 360, height: 740 },
    { width: 1366, height: 650 },
  ]) {
    test(`no cloud overlaps the copy at ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp)
      await page.goto('/')
      const copy = await page.locator('.landing-copy').boundingBox()
      expect(copy).not.toBeNull()
      for (const t of [0, 5, 10]) {
        if (t > 0) await page.waitForTimeout(5000)
        const hits = await page.evaluate((c) => {
          const out: string[] = []
          for (const el of Array.from(document.querySelectorAll('.cloud'))) {
            const r = el.getBoundingClientRect()
            if (r.width === 0 || r.height === 0) continue // display: none
            const overlaps = r.left < c.x + c.width && r.right > c.x && r.top < c.y + c.height && r.bottom > c.y
            if (overlaps)
              out.push(
                `${el.parentElement?.parentElement?.className} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`,
              )
          }
          return out
        }, copy!)
        expect(hits, `t=${t}s`).toEqual([])
      }
    })
  }
})
