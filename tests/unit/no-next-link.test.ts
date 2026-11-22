import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { expect, test } from 'vitest'

// Guards the rule that / and /resume ship no next/link client JS:
// the resume home link must stay a plain <a href="/">.
const roots = ['app', 'components'].map((dir) => resolve(process.cwd(), dir))

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(name) ? [path] : []
  })
}

test('app and components never import next/link', () => {
  const files = roots.flatMap(sourceFiles)
  expect(files.length).toBeGreaterThan(0)
  const offenders = files.filter((file) => readFileSync(file, 'utf8').includes('next/link'))
  expect(offenders).toEqual([])
})
