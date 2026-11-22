import { expect, test } from '@playwright/test'

const MAILTO = 'a[href="mailto:husny.sk@gmail.com"]'

test('landing shows name, pitch and contact above the fold', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  for (const loc of [page.locator('h1'), page.locator(MAILTO).first()]) {
    await expect(loc).toBeVisible()
    const box = await loc.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.y).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(1280)
    expect(box!.y + box!.height).toBeLessThanOrEqual(720)
  }
})

test('block art is labelled', async ({ page }) => {
  await page.goto('/')
  const img = page.locator('[role="img"]')
  await expect(img).toHaveCount(1)
  await expect(img).toHaveAccessibleName(/HUSNY built from blocks/)
})

test('keyboard focus is visible', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeVisible()
  await page.keyboard.press('Enter')
  const inMain = await page.evaluate(
    () => !!document.activeElement?.closest('#main') || document.activeElement?.id === 'main',
  )
  expect(inMain).toBe(true)

  // Controller ruling: .btn focus is a lantern box-shadow ring (outline none, notched clip-path).
  await page.goto('/')
  const link = page.getByRole('link', { name: 'Read the résumé' })
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab')
    if (await link.evaluate((el) => el === document.activeElement)) break
  }
  await expect(link).toBeFocused()
  const shadow = await link.evaluate((el) => getComputedStyle(el).boxShadow)
  expect(shadow).toContain('rgb(255, 211, 78)')
})

test('keyboard focus shows an outline in forced-colors mode', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await page.goto('/')
  const link = page.getByRole('link', { name: 'Read the résumé' })
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab')
    if (await link.evaluate((el) => el === document.activeElement)) break
  }
  await expect(link).toBeFocused()
  const style = await link.evaluate((el) => getComputedStyle(el).outlineStyle)
  expect(style).not.toBe('none')
})
