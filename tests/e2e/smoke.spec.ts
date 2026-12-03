import { expect, test } from '@playwright/test'

test('root layout is ink and English', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html[lang="en"]')).toHaveCount(1)
  const bg = await page
    .locator('body')
    .evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(bg).toBe('rgb(11, 30, 38)')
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

test('landing nav and greeting use cream text for contrast', async ({ page }) => {
  await page.goto('/')
  const nav = await page
    .getByRole('link', { name: 'Projects' })
    .first()
    .evaluate((el) => getComputedStyle(el).color)
  expect(nav).toBe('rgb(243, 233, 210)')
  const hello = await page
    .getByText("Hi, I'm")
    .evaluate((el) => getComputedStyle(el).color)
  expect(hello).toBe('rgb(243, 233, 210)')
})
