import { readFileSync } from 'node:fs'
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
