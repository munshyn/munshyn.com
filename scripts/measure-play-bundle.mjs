// Builds the site, serves it, loads /play in headless Chromium and sums the gzip size of every
// JS and wasm file the page fetches before the town is playable. Also reports script counts on
// / and /resume (the 2D pages must not grow).
//
//   node scripts/measure-play-bundle.mjs            build, then measure
//   node scripts/measure-play-bundle.mjs --skip-build
import { spawn, spawnSync } from 'node:child_process'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'

const PORT = 3100
const BUDGET = 3 * 1024 * 1024
const skipBuild = process.argv.includes('--skip-build')
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'
const env = { ...process.env, NEXT_PUBLIC_E2E: '', NODE_ENV: 'production' }
const kb = (n) => `${(n / 1024).toFixed(1)} KB`

if (!skipBuild) {
  const r = spawnSync(npx, ['next', 'build'], { stdio: 'inherit', env, shell: process.platform === 'win32' })
  if (r.status !== 0) process.exit(r.status ?? 1)
}

const server = spawn(npx, ['next', 'start', '-p', String(PORT)], { env, shell: process.platform === 'win32', stdio: 'ignore' })
const stop = () => {
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
  else server.kill()
}
process.on('exit', stop)

const base = `http://localhost:${PORT}`
for (let i = 0; ; i++) {
  try {
    if ((await fetch(base)).ok) break
  } catch {}
  if (i > 60) {
    stop()
    throw new Error('server did not start')
  }
  await new Promise((r) => setTimeout(r, 500))
}

const scriptCount = async (path) => {
  const html = await (await fetch(base + path)).text()
  return (html.match(/<script\b[^>]*\bsrc=/g) ?? []).length
}

const files = new Map()
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  page.on('response', async (res) => {
    const url = new URL(res.url())
    if (!/\.(js|wasm)$/.test(url.pathname)) return
    try {
      files.set(url.pathname, gzipSync(await res.body(), { level: 9 }).length)
    } catch {}
  })
  await page.goto(`${base}/play`)
  await page.waitForSelector('#game-root[data-state="ready"]', { timeout: 60_000 })
  await page.waitForTimeout(1500)
} finally {
  await browser.close()
}

const counts = { '/': await scriptCount('/'), '/resume': await scriptCount('/resume'), '/play': await scriptCount('/play') }
stop()

const sorted = [...files.entries()].sort((a, b) => b[1] - a[1])
const total = sorted.reduce((s, [, n]) => s + n, 0)
console.log(`\n/play first-playable JS + wasm (gzip level 9): ${kb(total)} in ${sorted.length} files (budget ${kb(BUDGET)})`)
console.log('Top 5:')
for (const [name, n] of sorted.slice(0, 5)) console.log(`  ${kb(n).padStart(10)}  ${name}`)
console.log(`Script tags: / = ${counts['/']}, /resume = ${counts['/resume']}, /play = ${counts['/play']}`)
if (total > BUDGET) {
  console.error('FAIL: over budget')
  process.exit(1)
}
console.log('OK: within budget')
process.exit(0)
