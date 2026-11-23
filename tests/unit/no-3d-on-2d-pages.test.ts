import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { expect, test } from 'vitest'

// The 2D pages (/ and /resume) must never pull in the 3D game code.
// One exception, ruled by the controller: the landing PlayButton island may dynamically import
// '@/world/Game' to warm the chunk. Nothing else.
const targets = [
  'app/page.tsx',
  'app/layout.tsx',
  'app/resume',
  'components/landing',
  'components/resume',
  'components/ui',
  'components/contact',
]
const ALLOWED = 'components/landing/PlayButton.tsx'

function sourceFiles(path: string): string[] {
  if (!existsSync(path)) return []
  if (!statSync(path).isDirectory()) return [path]
  return readdirSync(path).flatMap((name) => sourceFiles(join(path, name)))
}

// every module specifier in import / export-from / require / dynamic import
function specifiers(src: string): string[] {
  const out: string[] = []
  const re = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)(['"`])([^'"`]+)\1/g
  for (const m of src.matchAll(re)) out.push(m[2])
  return out
}

const BANNED: RegExp[] = [
  /^@\/world(\/|$)/,
  /^(\.{1,2}\/)+(.*\/)?world(\/|$)/,
  /^@\/components\/play(\/|$)/,
  /^(\.{1,2}\/)+(.*\/)?play(\/|$)/,
  /^three(\/|$)/,
  /^@react-three(\/|$)/,
  /^zustand(\/|$)/,
  /^@dimforge(\/|$)/,
  /^postprocessing(\/|$)/,
]
const isBanned = (s: string) => BANNED.some((r) => r.test(s))
const rel = (f: string) => relative(process.cwd(), f).replaceAll('\\', '/')

test('the detector catches the import shapes it must', () => {
  const bad = [
    "import x from '../world/Game'",
    "import x from '../../world'",
    "import('@/world/Game')",
    "import { a } from 'three/addons/controls/OrbitControls.js'",
    "import { a } from 'three/examples/jsm/x'",
    "export * from '@/components/play/PlayClient'",
    "const t = require('three')",
    'import "@react-three/fiber"',
    "import {\n  a,\n} from '@/world/store'",
  ]
  for (const src of bad) expect(specifiers(src).some(isBanned), src).toBe(true)
  for (const src of ["import x from '@/components/ui/Button'", "import x from './Hero'", "import t from 'threadbare'"]) {
    expect(specifiers(src).some(isBanned), src).toBe(false)
  }
})

test('2D pages and their components import no 3D code', () => {
  const files = targets.flatMap((t) => sourceFiles(resolve(process.cwd(), t)))
  expect(files.length).toBeGreaterThan(5)
  expect(files.map(rel)).toContain('app/layout.tsx')
  const offenders = files
    .filter((f) => rel(f) !== ALLOWED)
    .filter((f) => specifiers(readFileSync(f, 'utf8')).some(isBanned))
    .map(rel)
  expect(offenders).toEqual([])
})

test('the landing PlayButton is the only 2D file that touches the game, and only via the dynamic import', () => {
  const file = resolve(process.cwd(), ALLOWED)
  expect(existsSync(file)).toBe(true)
  const src = readFileSync(file, 'utf8')
  expect(specifiers(src).filter(isBanned)).toEqual(['@/world/Game'])
  expect(src).toMatch(/import\(\s*['"]@\/world\/Game['"]\s*\)/)
  expect(src).not.toMatch(/(?:^|\n)\s*import\s[^(]*from\s*['"]@\/world/)
  const others = sourceFiles(resolve(process.cwd(), 'components/landing')).filter((f) => rel(f) !== ALLOWED)
  expect(others.length).toBeGreaterThan(1)
  for (const f of others) expect(specifiers(readFileSync(f, 'utf8')).filter(isBanned), rel(f)).toEqual([])
})
