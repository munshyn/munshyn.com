import { expect, test } from '@playwright/test'

test('play page mounts a canvas', async ({ page }) => {
  await page.goto('/play')
  await expect(page.locator('#game-root[data-state="ready"] canvas')).toBeVisible({ timeout: 15_000 })
})

test('webgl unavailable shows fallback', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null
      return (orig as (...a: unknown[]) => unknown).call(this, type, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext
  })
  await page.goto('/play')
  await expect(page.locator('[data-state="no-webgl"]')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Read the résumé' })).toHaveAttribute('href', '/resume')
})

test('cat moves while W is held and exposes data-cat', async ({ page }) => {
  await page.goto('/play')
  const root = page.locator('#game-root[data-state="ready"]')
  await expect(root).toBeVisible({ timeout: 15_000 })
  await expect(root).toHaveAttribute('data-cat', /^-?\d+(\.\d)?,-?\d+(\.\d)?,-?\d+(\.\d)?$/, { timeout: 10_000 })
  // let the cat settle onto the rooftop before measuring
  await page.waitForTimeout(800)
  const start = await root.getAttribute('data-cat')
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(1200)
  await page.screenshot({ path: 'test-results/cat-walk.png' })
  await page.keyboard.up('KeyW')
  const end = await root.getAttribute('data-cat')
  expect(end).not.toBe(start)
  const [x0, , z0] = start!.split(',').map(Number)
  const [x1, , z1] = end!.split(',').map(Number)
  expect(Math.hypot(x1 - x0, z1 - z0)).toBeGreaterThan(1.5)
})

test('cat hops up a 1-block step (rooftop stairs)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'keyboard-driven; chromium only')
  await page.goto('/play?spawn=26.3,38.6')
  const root = page.locator('#game-root[data-state="ready"]')
  await expect(root).toBeVisible({ timeout: 15_000 })
  await expect(root).toHaveAttribute('data-cat', /,/, { timeout: 10_000 })
  await page.waitForTimeout(800)
  const yOf = async () => Number((await root.getAttribute('data-cat'))!.split(',')[1])
  const y0 = await yOf()
  expect(y0).toBeLessThan(0.3)
  // screen-down heads south-east, up the stairs
  await page.keyboard.down('KeyS')
  let maxY = y0
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(100)
    maxY = Math.max(maxY, await yOf())
  }
  await page.keyboard.up('KeyS')
  expect(maxY - y0).toBeGreaterThanOrEqual(0.95)
})
