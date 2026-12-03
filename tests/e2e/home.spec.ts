import { expect, test } from '@playwright/test'

const H2S = [
  "Things I've built",
  'Side projects',
  "How I work, and what I'm up to",
  'Away from the keyboard',
  'What I work with',
  "Let's talk",
]
const LINKS = [
  ['Work', 'work'],
  ['Projects', 'projects'],
  ['About', 'about'],
  ['Stack', 'stack'],
  ['Contact', 'contact'],
] as const

test('one h1 and the six h2s in order', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('main h2')).toHaveText(H2S)
})

for (const size of [
  { width: 1280, height: 720 },
  { width: 360, height: 740 },
  { width: 320, height: 640 },
  { width: 1920, height: 1080 },
]) {
  test(`bar links land headings clear of the bar at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size)
    await page.goto('/')
    const bar = page.locator('nav.hbar')
    for (const [label, id] of LINKS) {
      await bar.getByRole('link', { name: label, exact: true }).click()
      const h2 = page.locator(`#${id} h2`)
      await expect
        .poll(async () => {
          const a = (await h2.boundingBox())?.y ?? -1
          await page.waitForTimeout(150)
          const b = (await h2.boundingBox())?.y ?? -2
          return a === b ? a : -1
        })
        .toBeGreaterThanOrEqual(0)
      const barBottom = (await bar.boundingBox())!.y + (await bar.boundingBox())!.height
      const box = (await h2.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(barBottom)
      expect(box.y + box.height).toBeLessThanOrEqual(size.height)
      // only the clicked link is current, once the scroll has settled
      await expect(bar.locator('a[aria-current="true"]')).toHaveCount(1)
      // On a tall viewport Stack's click bottoms out the page with Contact also in view: same scroll position
      // as clicking Contact, so the last section wins there and is the only acceptable alternative.
      const ambiguous = label === 'Stack' && size.height >= 1000
      const want = ambiguous ? ['Stack', 'Contact'] : [label]
      await expect.poll(async () => bar.locator('a[aria-current="true"]').first().textContent()).toMatch(
        new RegExp(`^(${want.join('|')})$`),
      )
    }
  })
}

test('bar links stay on one row at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  const tops = await page
    .locator('nav.hbar a:not(.hbar-home)')
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)))
  expect(new Set(tops).size).toBe(1)
})

test('highlight clears at the hero and while the unlisted photos section is in view', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  const bar = page.locator('nav.hbar')
  await bar.getByRole('link', { name: 'Work', exact: true }).click()
  await expect(bar.locator('a[aria-current="true"]')).toHaveCount(1)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(bar.locator('a[aria-current="true"]')).toHaveCount(0)
  if (await page.locator('#beyond').count()) {
    await page.evaluate(() => document.getElementById('beyond')!.scrollIntoView())
    await expect(bar.locator('a[aria-current="true"]')).toHaveCount(0)
  }
})

test('bar stays at top 0 after scrolling to contact', async ({ page }) => {
  await page.goto('/')
  await page.locator('#contact').scrollIntoViewIfNeeded()
  await expect.poll(() => page.locator('nav.hbar').evaluate((el) => el.getBoundingClientRect().top)).toBe(0)
})

test('/resume is a 308 to /', async ({ request }) => {
  const res = await request.get('/resume', { maxRedirects: 0 })
  expect(res.status()).toBe(308)
  expect(new URL(res.headers()['location'], 'http://localhost:3000').pathname).toBe('/')
})

test('/resume#contact lands on /#contact with Let\'s talk in view', async ({ page }) => {
  await page.goto('/resume#contact')
  await expect(page).toHaveURL(/\/#contact$/)
  await expect(page.getByRole('heading', { name: "Let's talk" })).toBeInViewport()
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('job and cue animations are off', async ({ page }) => {
    await page.goto('/')
    for (const sel of ['.home-job', '.home-cue']) {
      const name = await page.locator(sel).first().evaluate((el, pseudo) => getComputedStyle(el, pseudo).animationName, sel.endsWith('cue') ? '::after' : null)
      expect(name).toBe('none')
    }
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('sections, anchors and mailto still work', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('main h2')).toHaveText(H2S)
    for (const [label, id] of LINKS) {
      await expect(page.locator('nav.hbar').getByRole('link', { name: label, exact: true })).toHaveAttribute(
        'href',
        `#${id}`,
      )
    }
    await expect(page.locator('#contact a[href^="mailto:"]').first()).toBeAttached()
    await expect(page.getByRole('button', { name: /copy email/i })).toBeHidden()
  })
})

test('no horizontal scroll at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/')
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(over).toBeLessThanOrEqual(0)
})

test.describe('copy email', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })
  test('copies the address and says Copied', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium')
    await page.goto('/')
    const text = (await page.locator('#contact-email').innerText()).trim()
    await page.getByRole('button', { name: /copy email/i }).click()
    await expect(page.getByText('Copied')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text)
  })
})
