import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/world/Game', () => ({ default: () => null }))

import { PlayButton } from '@/components/landing/PlayButton'

afterEach(() => {
  vi.useRealTimers()
})

describe('PlayButton', () => {
  it('is a normal link to /play before anything loads', () => {
    render(<PlayButton />)
    const a = screen.getByRole('link', { name: /play as my cat/i })
    expect(a.getAttribute('href')).toBe('/play')
    expect(a.getAttribute('data-umami-event')).toBe('play-start')
    expect(a.className).toContain('btn')
  })

  it('warms the game chunk when idle and then shows a complete bar', async () => {
    vi.useFakeTimers()
    render(<PlayButton />)
    expect(document.querySelector('[data-loadbar]')?.getAttribute('data-state')).toBe('loading')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(12000)
    })
    expect(document.querySelector('[data-loadbar]')?.getAttribute('data-state')).toBe('ready')
    // the bar is decoration; the link's accessible name stays clean
    expect(screen.getByRole('link', { name: 'Play as my cat' })).toBeTruthy()
  })
})
