import { expect, test } from '@playwright/test'
import { features } from '../../content/features'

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

test('cat yard is labelled', async ({ page }) => {
  await page.goto('/')
  const img = page.locator('[role="img"]')
  await expect(img).toHaveCount(1)
  await expect(img).toHaveAccessibleName(/cat yard at dusk/)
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

test.describe('motion', () => {
  test('block animations run by default', async ({ page }) => {
    await page.goto('/')
    const name = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).animationName)
    expect(await name('.yard-lane')).toContain('yard-walk')
    expect(await name('.vox-lantern')).not.toBe('none')
  })

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })
    test('block animations are off', async ({ page }) => {
      await page.goto('/')
      const name = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).animationName)
      expect(await name('.yard-lane')).toBe('none')
      expect(await name('.vox-lantern')).toBe('none')
      expect(await page.locator('.yard-lane .frame-b').first().evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
      expect(await name('.landing-name')).toBe('none')
      const opacities = await page.locator('.frame-b').evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity))
      expect(opacities.length).toBeGreaterThan(0)
      for (const o of opacities) expect(o).toBe('0')
      await expect(page.locator('.frame-a').first()).toBeVisible()
      await expect(page.locator('.nametag').first()).toBeVisible()
      for (const sel of ['h1', '.landing-role', '.landing-pitch']) await expect(page.locator(sel).first()).toBeVisible()
    })
  })

  test('no horizontal scroll at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto('/')
    const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
    expect(over).toBe(false)
  })
})

test.describe('while the town is closed', () => {
  test.skip(features.play, 'the town is open')

  test('Play says "Coming soon" on hover and keyboard focus, and goes nowhere', async ({ page }) => {
    await page.goto('/')
    const soon = page.getByRole('link', { name: 'Play as my cat' })
    const tip = page.getByRole('tooltip', { name: 'Coming soon' })
    await expect(soon).toHaveAttribute('aria-disabled', 'true')
    await expect(page.locator('a[href="/play"]')).toHaveCount(0)
    await soon.hover()
    await expect(tip).toHaveCSS('opacity', '1')
    // force: Playwright refuses to click aria-disabled elements, but a visitor can, and nothing must happen
    await soon.click({ force: true })
    await expect(page).toHaveURL(/\/$/)
    await page.mouse.move(0, 0)
    await soon.focus()
    await expect(tip).toHaveCSS('opacity', '1')
  })
})

test.describe('once the town is open', () => {
  test.skip(!features.play, 'the town is closed: Play shows "Coming soon"')

  test('Play as my cat opens the town with a ready canvas', async ({ page }) => {
    await page.goto('/')
    const play = page.getByRole('link', { name: 'Play as my cat' })
    await expect(play).toHaveAttribute('href', '/play')
    await expect(play).toHaveAttribute('data-umami-event', 'play-start')
    await play.click()
    await expect(page).toHaveURL(/\/play$/)
    await expect(page.locator('#game-root[data-state="ready"] canvas')).toBeVisible({ timeout: 20_000 })
  })

  test('the landing play bar completes once the bundle is warm', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('[data-loadbar]')).toHaveAttribute('data-state', 'ready', { timeout: 30_000 })
  })

  test('the landing play link works without JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false })
    const page = await ctx.newPage()
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Play as my cat' })).toHaveAttribute('href', '/play')
    await ctx.close()
  })
})
