import { expect, test } from '@playwright/test'

test('root layout is ink and English', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html[lang="en"]')).toHaveCount(1)
  const bg = await page
    .locator('body')
    .evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(bg).toBe('rgb(27, 20, 36)')
})
