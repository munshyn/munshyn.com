import { expect, test } from '@playwright/test'

test('resume renders every non-empty section', async ({ page }) => {
  await page.goto('/resume')
  for (const id of ['intro', 'quests', 'inventory', 'builds', 'achievements', 'cats', 'contact']) {
    await expect(page.locator(`#${id}`)).toBeVisible()
  }
  await expect(page.locator('#ai')).toHaveCount(0)
  await expect(page.locator('#photos')).toHaveCount(0)
})

test('no horizontal scroll at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  for (const path of ['/', '/resume']) {
    await page.goto(path)
    const w = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(w, path).toBeLessThanOrEqual(360)
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('mailto works with JS disabled', async ({ page, request }) => {
    await page.goto('/resume#contact')
    await expect(page.locator('#contact a[href="mailto:husny.sk@gmail.com"]').first()).toBeAttached()
    for (const path of ['/', '/resume']) {
      const res = await request.get(path)
      expect(await res.text()).not.toContain('husny.sk@gmail.com')
    }
  })
})
