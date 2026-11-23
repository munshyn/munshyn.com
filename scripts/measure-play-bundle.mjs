// Builds the site, serves it on a free port, loads /play in headless Chromium and sums the gzip
// size of every JS and wasm file the page fetches before the town is playable. Also reports script
// counts on / and /resume (the 2D pages must not grow).
//
// It fails (never passes vacuously) if nothing was captured, the game chunk was not seen, the total
// is implausibly small, any response body could not be read, or the served build is not the one
// just built (.next/BUILD_ID).
//
//   node scripts/measure-play-bundle.mjs            build, then measure
//   node scripts/measure-play-bundle.mjs --skip-build
import { spawn, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'

const BUDGET = 3 * 1024 * 1024
const FLOOR = 300 * 1024
const skipBuild = process.argv.includes('--skip-build')
const win = process.platform === 'win32'
const npx = win ? 'npx.cmd' : 'npx'
const env = { ...process.env, NEXT_PUBLIC_E2E: '', NODE_ENV: 'production' }
const kb = (n) => `${(n / 1024).toFixed(1)} KB`
const fail = (msg) => {
  console.error(`FAIL: ${msg}`)
  stop()
  process.exit(1)
}

let server
function stop() {
  if (!server?.pid) return
  if (win) spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
  else server.kill()
}
process.on('exit', stop)

if (!skipBuild) {
  const r = spawnSync(npx, ['next', 'build'], { stdio: 'inherit', env, shell: win })
  if (r.status !== 0) process.exit(r.status ?? 1)
}

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = createServer()
    s.once('error', reject)
    s.listen(0, () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })

const buildId = readFileSync('.next/BUILD_ID', 'utf8').trim()
const PORT = await freePort()
const base = `http://localhost:${PORT}`
server = spawn(npx, ['next', 'start', '-p', String(PORT)], { env, shell: win, stdio: 'ignore' })

for (let i = 0; ; i++) {
  try {
    if ((await fetch(base)).ok) break
  } catch {}
  if (i > 60) fail('server did not start')
  await new Promise((r) => setTimeout(r, 500))
}

// our own server on a fresh port, but still prove it serves the build we just made
const playHtml = await (await fetch(`${base}/play`)).text()
if (!playHtml.includes(buildId)) fail(`served /play does not contain BUILD_ID ${buildId}: stale or wrong build`)

const scriptCount = async (path) => ((await (await fetch(base + path)).text()).match(/<script\b[^>]*\bsrc=/g) ?? []).length

const files = new Map()
const failures = []
const pending = []
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  page.on('response', (res) => {
    const url = new URL(res.url())
    if (!/\.(js|wasm)$/.test(url.pathname)) return
    pending.push(
      res
        .body()
        .then((buf) => {
          files.set(url.pathname, { gz: gzipSync(buf, { level: 9 }).length, game: /three|rapier|WebGLRenderer/.test(buf.toString('latin1')) })
        })
        .catch((e) => failures.push(`${url.pathname}: ${e.message}`)),
    )
  })
  await page.goto(`${base}/play`)
  await page.waitForSelector('#game-root[data-state="ready"]', { timeout: 60_000 })
  await page.waitForTimeout(1500)
  await Promise.all(pending)
} finally {
  await browser.close()
}

const counts = { '/': await scriptCount('/'), '/resume': await scriptCount('/resume'), '/play': await scriptCount('/play') }
stop()

const sorted = [...files.entries()].sort((a, b) => b[1].gz - a[1].gz)
const total = sorted.reduce((s, [, f]) => s + f.gz, 0)
console.log(`\n/play first-playable JS + wasm (gzip level 9): ${kb(total)} in ${sorted.length} files (budget ${kb(BUDGET)})`)
console.log('Top 5:')
for (const [name, f] of sorted.slice(0, 5)) console.log(`  ${kb(f.gz).padStart(10)}  ${name}${f.game ? '  [game code]' : ''}`)
console.log(`Script tags: / = ${counts['/']}, /resume = ${counts['/resume']}, /play = ${counts['/play']}`)

if (failures.length) fail(`could not read ${failures.length} response bod${failures.length === 1 ? 'y' : 'ies'}:\n  ${failures.join('\n  ')}`)
if (sorted.length === 0) fail('no JS or wasm files were captured')
if (!sorted.some(([, f]) => f.game)) fail('the game chunk (three / rapier) was never seen: the page did not load the town')
if (total < FLOOR) fail(`total ${kb(total)} is below the ${kb(FLOOR)} sanity floor`)
if (total > BUDGET) fail('over budget')
console.log(`OK: within budget (build ${buildId})`)
process.exit(0)
