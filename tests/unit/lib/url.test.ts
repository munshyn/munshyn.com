import { describe, expect, it } from 'vitest'
import { isRealUrl } from '@/lib/url'

describe('isRealUrl', () => {
  it('accepts real urls', () => expect(isRealUrl('https://x.y')).toBe(true))
  it('rejects empty, missing and TODO values', () => {
    expect(isRealUrl(undefined)).toBe(false)
    expect(isRealUrl('')).toBe(false)
    expect(isRealUrl('TODO link')).toBe(false)
  })
})
