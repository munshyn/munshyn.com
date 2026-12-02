import { expect, test } from '@playwright/test'

test('resume renders every non-empty section', async ({ page }) => {
  await page.goto('/resume')
  for (const id of ['intro', 'quests', 'inventory', 'builds', 'education', 'cats', 'contact']) {
    await expect(page.locator(`#${id}`)).toBeVisible()
  }
  await expect(page.locator('#ai')).toHaveCount(0)
  await expect(page.locator('#photos')).toHaveCount(0)
})

test('the name is the h1', async ({ page }) => {
  await page.goto('/resume')
  await expect(page.locator('h1')).toHaveText('Husny Musharraf')
})

test('section nav scrolls to each target and never covers its heading', async ({ page }) => {
  await page.goto('/resume')
  const nav = page.getByRole('navigation', { name: 'Résumé sections' })
  const targets = { Experience: 'quests', Skills: 'inventory', Projects: 'builds', Contact: 'contact' }
  for (const [label, id] of Object.entries(targets)) {
    await nav.getByRole('link', { name: label }).click()
    await expect(page).toHaveURL(new RegExp(`#${id}$`))
    await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    // let smooth scrolling settle
    await page.waitForFunction(() => {
      const w = window as unknown as { __y?: number }
      const y = window.scrollY
      const settled = w.__y === y
      w.__y = y
      return settled
    }, undefined, { polling: 100 })
    const navBottom = (await nav.boundingBox())!.y + (await nav.boundingBox())!.height
    const h2Top = (await page.locator(`#${id} h2`).first().boundingBox())!.y
    expect(h2Top, `#${id} heading vs nav`).toBeGreaterThanOrEqual(navBottom)
  }
})

test('Show more reveals the 4th highlight', async ({ page }) => {
  await page.goto('/resume')
  const details = page.locator('details:has(summary:text-is("Show more"))').first()
  const fourth = details.locator('li').first()
  await expect(fourth).toBeHidden()
  await details.locator('summary').click()
  await expect(fourth).toBeVisible()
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
