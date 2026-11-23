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

test('keyboard moves the cat', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'keyboard; chromium only')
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
  await page.goto('/play?spawn=26.3,38.6&quality=low')
  const root = page.locator('#game-root[data-state="ready"]')
  await expect(root).toBeVisible({ timeout: 15_000 })
  await expect(root).toHaveAttribute('data-cat-y', /./, { timeout: 10_000 })
  await page.waitForTimeout(800)
  // data-cat-y is unrounded (E2E builds only): data-cat is rounded to 0.1, too coarse for a 0.95 threshold
  const yOf = async () => Number(await root.getAttribute('data-cat-y'))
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

/**
 * Functional tests pin the Low tier: software-rendered High frames take seconds, and (now that the
 * frame-rate monitor only runs after load) nothing demotes the tier for us. Tier tests pass their own.
 */
async function ready(page: Page, url = '/play') {
  await page.goto(url.includes('quality=') ? url : `${url}${url.includes('?') ? '&' : '?'}quality=low`)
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

test('one-thumb drag moves the cat and releasing stops it', async ({ page }, info) => {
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
  const box = (await page.getByRole('button', { name: /places found/i }).boundingBox())!
  const cdp = await page.context().newCDPSession(page)
  const pt = [{ x: box.x + box.width / 2, y: box.y + box.height / 2, id: 1 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(1500)
  const [x1, z1] = await posOf(root)
  expect(Math.hypot(x1 - x0, z1 - z0)).toBeLessThan(0.3)
})

/**
 * Pixel test for the cat's x-ray silhouette. E2E builds keep the drawing buffer, expose the
 * silhouette material (window.__xray) and the cat's body position on the canvas (data-cat-screen).
 * Reads the box around the cat with the silhouette on, off, then on again, and counts the pixels
 * that differ ONLY because of the silhouette (frames 1 and 3 agree, frame 2 does not).
 */
async function xrayPixels(page: Page, root: Locator) {
  await expect(root).toHaveAttribute('data-cat-screen', /^-?\d+,-?\d+$/)
  await page.waitForTimeout(500)
  return page.evaluate(async () => {
    const root = document.getElementById('game-root')!
    const [cx, cy] = root.getAttribute('data-cat-screen')!.split(',').map(Number)
    const canvas = root.querySelector('canvas') as HTMLCanvasElement
    const k = canvas.width / canvas.clientWidth
    const R = 28
    const x0 = Math.max(0, Math.round((cx - R) * k))
    const y0 = Math.max(0, Math.round((cy - R) * k))
    const w = Math.round(2 * R * k)
    const copy = document.createElement('canvas')
    copy.width = w
    copy.height = w
    const ctx = copy.getContext('2d', { willReadFrequently: true })!
    const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120))))
    const snap = async () => {
      await frame()
      ctx.drawImage(canvas, x0, y0, w, w, 0, 0, w, w)
      return ctx.getImageData(0, 0, w, w).data
    }
    const mat = (window as unknown as { __xray: { visible: boolean } }).__xray
    const a = await snap()
    mat.visible = false
    const b = await snap()
    mat.visible = true
    const c = await snap()
    const d = (p: Uint8ClampedArray, q: Uint8ClampedArray, i: number) =>
      Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]))
    let changed = 0
    let lighter = 0
    for (let i = 0; i < a.length; i += 4) {
      if (d(a, c, i) > 6 || d(a, b, i) <= 12) continue
      changed++
      if (a[i] + a[i + 1] + a[i + 2] > b[i] + b[i + 1] + b[i + 2]) lighter++
    }
    return { changed, lighter }
  })
}

test.describe('cat x-ray silhouette (pixels)', () => {
  test.use({ reducedMotion: 'reduce' }) // a still cat and camera: frames can be compared

  test('draws over the cat where the town hides it', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'pixel readback; chromium only')
    const root = await ready(page, '/play?spawn=4,14.5') // just north of a Builds Yard plinth that stays opaque
    const r = await xrayPixels(page, root)
    expect(r.changed).toBeGreaterThan(25)
    expect(r.lighter / r.changed).toBeGreaterThan(0.8) // cream lifts what it covers
  })

  test('never tints the cat where it is plainly visible', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'pixel readback; chromium only')
    const root = await ready(page, '/play?spawn=26.5,18') // open plaza floor, nothing nearer the camera
    const r = await xrayPixels(page, root)
    expect(r.changed).toBeLessThanOrEqual(2)
  })
})

test('tapping the ground walks the cat there', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'mouse tap; chromium only')
  const root = await ready(page)
  const [x0, z0] = await posOf(root)
  const vp = page.viewportSize()!
  const [tx, ty] = [vp.width / 2 + 120, vp.height / 2 + 40]
  // where that screen point lands in the world (E2E hook on the picker)
  const target = await page.evaluate(
    ([x, y]) => (window as unknown as { __pick: (x: number, y: number) => { type: string; x: number; z: number } }).__pick(x, y),
    [tx, ty],
  )
  expect(target.type).toBe('ground')
  await page.mouse.click(tx, ty)
  await page.waitForTimeout(1500)
  const [x1, z1] = await posOf(root)
  const before = Math.hypot(target.x - x0, target.z - z0)
  const after = Math.hypot(target.x - x1, target.z - z1)
  expect(before).toBeGreaterThan(1.5)
  expect(after).toBeLessThan(before - 1)
})

test('tapping the world outside an open panel closes it and does not walk the cat', async ({ page }, info) => {
  test.setTimeout(60_000)
  const root = await ready(page, '/play?spawn=19,32')
  const before = await root.getAttribute('data-cat')
  await page.getByRole('button', { name: 'Contact' }).click()
  const dlg = page.getByRole('dialog')
  await expect(dlg).toBeVisible()
  await page.waitForTimeout(400)
  // somewhere on the world that is clear of the panel and the HUD: the mobile sheet is at the bottom, the desktop card on the right
  const vp = page.viewportSize()!
  const [x, y] = info.project.name === 'mobile' ? [vp.width / 2, vp.height * 0.3] : [vp.width * 0.25, vp.height * 0.4]
  if (info.project.name === 'mobile') await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  await expect(dlg).toHaveCount(0)
  await expect(root).not.toHaveAttribute('data-panel', /./)
  await page.waitForTimeout(1200)
  expect(await root.getAttribute('data-cat')).toBe(before) // the tap was spent on closing
})

test('after clicking a visited hotbar slot, WASD still walks the cat', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'keyboard; chromium only')
  await page.setViewportSize({ width: 1280, height: 800 })
  const root = await ready(page)
  await page.getByRole('group', { name: 'Fast travel' }).getByRole('button', { name: 'Rooftop' }).click()
  await expect(root).toBeFocused() // focus went back to the game, not the button
  await page.waitForTimeout(1000)
  const [x0, z0] = await posOf(root)
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(1200)
  await page.keyboard.up('KeyW')
  const [x1, z1] = await posOf(root)
  expect(Math.hypot(x1 - x0, z1 - z0)).toBeGreaterThan(1.5)
})

test('with focus left on a HUD button, WASD still walks the cat', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'keyboard; chromium only')
  await page.setViewportSize({ width: 1280, height: 800 })
  const root = await ready(page)
  await page.getByRole('button', { name: 'Settings' }).focus()
  await expect(page.getByRole('button', { name: 'Settings' })).toBeFocused()
  const [x0, z0] = await posOf(root)
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(1200)
  await page.keyboard.up('KeyW')
  const [x1, z1] = await posOf(root)
  expect(Math.hypot(x1 - x0, z1 - z0)).toBeGreaterThan(1.5)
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

test('desktop HUD: E opens a skill panel, Esc closes it and focus returns to the game', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'keyboard; chromium only')
  await page.setViewportSize({ width: 1280, height: 800 })
  const root = await ready(page, '/play?spawn=19,32')
  await expect(page.getByText('Software engineer, AI engineer')).toBeVisible()
  await expect(page.getByRole('group', { name: 'Fast travel' }).getByRole('button')).toHaveCount(8)
  await expect(page.getByRole('button', { name: /^Read the .+ sign$/ })).toBeVisible()
  await page.keyboard.press('KeyE')
  const dlg = page.getByRole('dialog')
  await expect(dlg).toBeVisible()
  await expect(dlg.getByRole('heading')).toBeFocused()
  await page.waitForTimeout(400)
  await page.screenshot({ path: 'test-results/task-8-desktop.png' })
  await page.keyboard.press('Escape')
  await expect(dlg).toHaveCount(0)
  await expect(root).not.toHaveAttribute('data-panel', /./)
  await expect(root).toBeFocused()
})

test('hotbar tap does not move the cat', async ({ page }, info) => {
  test.setTimeout(60_000)
  test.skip(info.project.name !== 'mobile', 'touch; mobile project only')
  await page.setViewportSize({ width: 375, height: 812 })
  const root = await ready(page, '/play?spawn=19,32')
  const before = await root.getAttribute('data-cat')
  const chip = page.getByRole('button', { name: /places found/i })
  await expect(chip).toContainText(/\d \/ 5/)
  await chip.tap()
  const grid = page.getByRole('group', { name: 'Fast travel' })
  await expect(grid).toBeVisible()
  await page.screenshot({ path: 'test-results/task-8-mobile-hotbar.png' })
  await grid.getByRole('button', { name: 'Plaza' }).tap({ force: true }) // aria-disabled (not found yet): stays put
  await page.waitForTimeout(500)
  expect(await root.getAttribute('data-cat')).toBe(before)
  // opening a panel closes the grid
  await expect(grid).toBeVisible()
  await page.getByRole('button', { name: 'Contact' }).tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(grid).toHaveCount(0)
})

test('mobile: the prompt opens a bottom sheet that a swipe closes, with no action buttons', async ({ page }, info) => {
  test.setTimeout(60_000)
  test.skip(info.project.name !== 'mobile', 'touch; mobile project only')
  await page.setViewportSize({ width: 375, height: 812 })
  const root = await ready(page, '/play?spawn=19,32')
  await expect(page.getByRole('button', { name: /^(Jump|Meow|Read)$/ })).toHaveCount(0)
  const prompt = page.getByRole('button', { name: /^Read the .+ sign$/ })
  await expect(prompt).toBeVisible()
  await expect(page.locator('.hud .keycap')).toHaveCount(0)
  await prompt.tap()
  const dlg = page.getByRole('dialog')
  await expect(dlg).toBeVisible()
  await expect(dlg).toHaveClass(/sheet/)
  await expect(root).toHaveAttribute('data-panel', /^skill:/)
  await page.waitForTimeout(500)
  await page.screenshot({ path: 'test-results/task-8-mobile-sheet.png' })
  const box = (await page.getByTestId('sheet-grab').boundingBox())!
  const cdp = await page.context().newCDPSession(page)
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  const send = (type: string, dy?: number) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: dy === undefined ? [] : [{ x, y: y + dy, id: 1 }],
    } as never)
  await send('touchStart', 0)
  await send('touchMove', 40)
  await send('touchMove', 90)
  await send('touchEnd')
  await expect(dlg).toHaveCount(0)
  await expect(root).not.toHaveAttribute('data-panel', /./)
})

test('tap to walk (touch): the cat heads toward the tapped point', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'touch pointer events; mobile project only')
  const root = await ready(page, '/play?spawn=plaza')
  const [x0] = await posOf(root)
  const vp = page.viewportSize()!
  // Pointer events are dispatched in one task: on a software renderer a CDP touchStart and touchEnd
  // can be a whole slow frame apart, which would turn a real tap into a "long press" (> 250ms).
  await page.evaluate(
    ([x, y]) => {
      const el = document.elementFromPoint(x, y)!
      const init = { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true }
      el.dispatchEvent(new PointerEvent('pointerdown', init))
      el.dispatchEvent(new PointerEvent('pointerup', init))
    },
    [vp.width / 2 + 60, vp.height / 2 + 120],
  )
  // down-right on screen is world +x (and +z): the distance to the tapped point shrinks as x grows
  await expect.poll(async () => (await posOf(root))[0] - x0, { timeout: 5000 }).toBeGreaterThan(0.5)
})

test('reading a sign: walk into a market shop, E opens its skill panel, Escape closes it', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'keyboard; chromium only')
  const root = await ready(page, '/play?spawn=market')
  await expect(root).toHaveAttribute('data-district', 'market')
  const read = page.getByRole('button', { name: /^Read the .+ sign$/ })
  await page.keyboard.down('KeyW')
  await expect(read).toBeVisible({ timeout: 8000 })
  await page.keyboard.up('KeyW')
  await page.keyboard.press('KeyE')
  const dlg = page.getByRole('dialog')
  await expect(dlg).toBeVisible()
  await expect(dlg.getByRole('heading')).not.toBeEmpty()
  await expect(root).toHaveAttribute('data-panel', /^skill:.+/)
  await page.keyboard.press('Escape')
  await expect(dlg).toHaveCount(0)
})

test('resize keeps canvas full-viewport', async ({ page }) => {
  const root = await ready(page)
  for (const size of [
    { width: 800, height: 600 },
    { width: 375, height: 812 },
  ]) {
    await page.setViewportSize(size)
    await expect
      .poll(
        async () => {
          const b = await page.locator('#game-root canvas').boundingBox()
          return b && { x: Math.round(b.x) + 0, y: Math.round(b.y) + 0, width: Math.round(b.width), height: Math.round(b.height) }
        },
        { timeout: 20_000 },
      )
      .toEqual({ x: 0, y: 0, ...size })
    await expect(root).toHaveAttribute('data-state', 'ready')
  }
})

test.describe('reduced motion', () => {
  const transitionOf = (page: Page) =>
    page.getByRole('dialog').evaluate((el) => {
      const cs = getComputedStyle(el)
      return { t: cs.transitionDuration, a: cs.animationName }
    })

  test('the OS preference makes a panel appear with no transition', async ({ browser }, info) => {
    const ctx = await browser.newContext({ ...info.project.use, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await ready(page)
    await page.getByRole('button', { name: 'Contact' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    expect(await transitionOf(page)).toEqual({ t: '0s', a: 'none' })
    await ctx.close()
  })

  test('the in-game setting does the same without the OS preference', async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem(
        'blocktown:settings',
        JSON.stringify({ sound: true, quality: 'auto', reducedMotion: true, showControls: true }),
      ),
    )
    await ready(page)
    await page.getByRole('button', { name: 'Contact' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    expect(await transitionOf(page)).toEqual({ t: '0s', a: 'none' })
  })
})

test('quality tier downgrades when the frame rate is low', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'chromium only')
  test.setTimeout(90_000)
  await page.goto('/play?fps=10')
  const root = page.locator('#game-root')
  await expect(root).toHaveAttribute('data-quality', 'high') // not demoted while loading
  // the monitor arms after the cat exists and 60 frames have rendered (slow on a software GL), then needs two declines
  await expect(root).toHaveAttribute('data-quality', 'low', { timeout: 60_000 })
  await expect(root).toHaveAttribute('data-state', 'ready')
})

for (const tier of ['low', 'high'] as const) {
  test(`draw calls stay within the 150 budget on the starting view (${tier})`, async ({ page }, info) => {
    test.setTimeout(120_000)
    test.skip(info.project.name !== 'chromium', 'chromium only')
    const root = await ready(page, `/play?quality=${tier}`)
    await expect(root).toHaveAttribute('data-quality', tier)
    await expect(root).toHaveAttribute('data-draw-calls', /^\d+$/, { timeout: 60_000 })
    expect(Number(await root.getAttribute('data-draw-calls'))).toBeLessThanOrEqual(150)
  })
}

test('renderer creation failing after a successful probe still shows the fallback', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    let calls = 0
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
        // the first call is the hasWebGL probe: let it succeed. Every later one (the renderer) fails.
        if (++calls > 1) return null
      }
      return (orig as (...a: unknown[]) => unknown).call(this, type, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext
  })
  await page.goto('/play')
  await expect(page.locator('#game-root[data-state="no-webgl"]')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole('link', { name: 'Read the résumé' })).toHaveAttribute('href', '/resume')
})
