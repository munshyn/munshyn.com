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
