import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { expect, test } from 'vitest'

// The 2D pages (/ and /resume) must never pull in the 3D game code.
const targets = [
  'app/page.tsx',
  'app/resume',
  'components/landing',
  'components/resume',
  'components/ui',
  'components/contact',
]

function sourceFiles(path: string): string[] {
  if (!existsSync(path)) return []
  if (!statSync(path).isDirectory()) return [path]
  return readdirSync(path).flatMap((name) => sourceFiles(join(path, name)))
}

const banned = ["'@/world", "'three'", "'@react-three/", "'zustand'", '"@/world', '"three"', '"@react-three/', '"zustand"']

test('2D pages and their components import no 3D code', () => {
  const files = targets.flatMap((t) => sourceFiles(resolve(process.cwd(), t)))
  expect(files.length).toBeGreaterThan(5)
  const offenders = files.filter((f) => {
    const src = readFileSync(f, 'utf8')
    return banned.some((b) => src.includes(b))
  })
  expect(offenders).toEqual([])
})
