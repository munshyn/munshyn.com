import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(join(process.cwd(), 'app/globals.css'), 'utf8').toLowerCase()

describe('teal dusk theme', () => {
  it('defines the teal sky tokens', () => {
    expect(css).toContain('--color-sky-top: #163a48')
    expect(css).toContain('--color-sky-mid: #2c6a70')
    expect(css).toContain('--color-glow: #ffb98a')
  })

  it('has no leftover purples', () => {
    for (const old of ['#5b4c9e', '#6e5aa8', '#2e2340', '#1b1424', '#20182e', '#3a2d50', '#241b33', '#a39ab4']) {
      expect(css).not.toContain(old)
    }
  })
})

describe('source-wide palette guard', () => {
  const OLD = [
    '#5B4C9E', '#6E5AA8', '#2E2340', '#4A3A63', '#170F22', '#1B1424', '#B9AFC9', '#6F6A7E', '#908AA1',
    '#45405A', '#20182E', '#3A2D50', '#241B33', '#A39AB4', '#B8A6E8', '#3C2F63', '#453873', '#5A4A8A',
    '#7A6A8F', '#6B5F7A', '#2A2038', '#3A3346', '#6E6A79', '#7E7A8C', '#5D5868', '#8E8AA0', '#15121C',
    'rgb(23 15 34',
  ].map((s) => s.toLowerCase())

  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = join(dir, e.name)
      if (e.isDirectory()) return e.name === 'node_modules' || e.name === '.next' ? [] : walk(p)
      return /\.(ts|tsx|css|svg)$/.test(e.name) ? [p] : []
    })

  it('has no old purple palette values in app, components, lib, world or content', () => {
    const hits: string[] = []
    for (const dir of ['app', 'components', 'lib', 'world', 'content']) {
      const root = join(process.cwd(), dir)
      if (!existsSync(root)) continue
      for (const file of walk(root)) {
        const text = readFileSync(file, 'utf8').toLowerCase()
        for (const old of OLD) if (text.includes(old)) hits.push(`${file} ${old}`)
      }
    }
    expect(hits).toEqual([])
  })
})
