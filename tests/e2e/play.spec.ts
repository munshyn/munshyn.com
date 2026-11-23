import { expect, test, type Locator, type Page } from '@playwright/test'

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

async function ready(page: Page, url = '/play') {
  await page.goto(url)
  const root = page.locator('#game-root[data-state="ready"]')
  await expect(root).toBeVisible({ timeout: 15_000 })
  await expect(root).toHaveAttribute('data-cat', /,/, { timeout: 10_000 })
  await page.waitForTimeout(800)
  return root
}
const posOf = async (root: Locator) => {
  const [x, , z] = (await root.getAttribute('data-cat'))!.split(',').map(Number)
  return [x, z] as const
}
/** One touch id only, via CDP: this is the one-thumb guarantee. */
async function touchApi(page: Page) {
  const cdp = await page.context().newCDPSession(page)
  return (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: 187, y, id: 1 }] })
}

test('a single-touch drag moves the cat and releasing stops it', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'touch drag via CDP; mobile project only')
  const root = await ready(page)
  const [x0, z0] = await posOf(root)
  const touch = await touchApi(page)
  await touch('touchStart', 600)
  await touch('touchMove', 560)
  await touch('touchMove', 520)
  await page.waitForTimeout(1200)
  await touch('touchEnd')
  const [x1, z1] = await posOf(root)
  expect(Math.hypot(x1 - x0, z1 - z0)).toBeGreaterThan(1.5)
  await page.waitForTimeout(600)
  const a = await posOf(root)
  await page.waitForTimeout(600)
  const b = await posOf(root)
  expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeLessThan(0.3)
})

test('a jittery touch under 10px does not move the cat', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'touch drag via CDP; mobile project only')
  const root = await ready(page)
  const [x0, z0] = await posOf(root)
  const touch = await touchApi(page)
  await touch('touchStart', 600)
  await touch('touchMove', 594)
  await page.waitForTimeout(1000)
  await touch('touchEnd')
  const [x1, z1] = await posOf(root)
  expect(Math.hypot(x1 - x0, z1 - z0)).toBeLessThan(0.3)
})

test('a tap on a [data-hud] element does not move the cat', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'touch; mobile project only')
  const root = await ready(page)
  const [x0, z0] = await posOf(root)
  const box = (await page.getByTestId('hud-zone').boundingBox())!
  const cdp = await page.context().newCDPSession(page)
  const pt = [{ x: box.x + box.width / 2, y: box.y + box.height / 2, id: 1 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(1500)
  const [x1, z1] = await posOf(root)
  expect(Math.hypot(x1 - x0, z1 - z0)).toBeLessThan(0.3)
})

test('tapping the ground walks the cat there', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'mouse tap; chromium only')
  const root = await ready(page)
  const [x0, z0] = await posOf(root)
  const vp = page.viewportSize()!
  await page.mouse.click(vp.width / 2 + 120, vp.height / 2 + 40)
  await page.waitForTimeout(1500)
  const [x1, z1] = await posOf(root)
  expect(Math.hypot(x1 - x0, z1 - z0)).toBeGreaterThan(1)
})

test('E near a market shop opens its panel', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'keyboard; chromium only')
  const root = await ready(page, '/play?spawn=19,32')
  await expect(root).not.toHaveAttribute('data-panel', /./)
  await page.keyboard.press('KeyE')
  await expect(root).toHaveAttribute('data-panel', /^skill:.+/)
})

test('walking down from the rooftop into the market sets data-district', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'keyboard; chromium only')
  const root = await ready(page)
  await expect(root).toHaveAttribute('data-district', 'rooftop')
  const xOf = async () => (await posOf(root))[0]
  // D + S is due east: line up with the 2-wide crate stair (x 27 to 29)
  await page.keyboard.down('KeyD')
  await page.keyboard.down('KeyS')
  for (let i = 0; i < 40 && (await xOf()) < 27.6; i++) await page.waitForTimeout(50)
  await page.keyboard.up('KeyS')
  // D + W is due north: down the stair and out onto the street
  await page.keyboard.down('KeyW')
  await expect(root).toHaveAttribute('data-district', 'market', { timeout: 6000 })
  await page.keyboard.up('KeyW')
  await page.keyboard.up('KeyD')
})
