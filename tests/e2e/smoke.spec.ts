import { expect, test } from '@playwright/test'

test('root layout is ink and English', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html[lang="en"]')).toHaveCount(1)
  const bg = await page
    .locator('body')
    .evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(bg).toBe('rgb(27, 20, 36)')
})

test('skip link focus ring stays inside the notched clip-path', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const link = page.getByRole('link', { name: 'Skip to content' })
  await expect(link).toBeFocused()
  const style = await link.evaluate((el) => {
    const cs = getComputedStyle(el)
    return { shadow: cs.boxShadow, clip: cs.clipPath }
  })
  expect(style.shadow).toContain('rgb(255, 211, 78)')
  expect(style.clip).toContain('-4px')
})
