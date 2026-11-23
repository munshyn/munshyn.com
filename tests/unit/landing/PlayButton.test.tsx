import { act, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/world/Game', () => ({ default: () => null }))

import { PlayButton } from '@/components/landing/PlayButton'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const bar = () => document.querySelector('[data-loadbar]')

describe('PlayButton', () => {
  it('is a normal link to /play before anything loads', () => {
    render(<PlayButton />)
    const a = screen.getByRole('link', { name: /play as my cat/i })
    expect(a.getAttribute('href')).toBe('/play')
    expect(a.getAttribute('data-umami-event')).toBe('play-start')
    expect(a.className).toContain('btn')
  })

  it('server-renders an empty, static idle bar (no animation state, box already there)', () => {
    const html = renderToString(<PlayButton />)
    expect(html).toContain('data-loadbar')
    expect(html).toContain('data-state="idle"')
    expect(html).not.toContain('data-state="loading"')
  })

  it('does not warm the game chunk on Data Saver, and keeps the idle bar box', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { connection: { saveData: true } }))
    const spy = vi.spyOn(window, 'setTimeout')
    render(<PlayButton />)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(12000)
    })
    expect(bar()?.getAttribute('data-state')).toBe('idle')
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })

  it('warms the game chunk when idle and then shows a complete bar', async () => {
    vi.useFakeTimers()
    render(<PlayButton />)
    expect(bar()?.getAttribute('data-state')).toBe('idle') // nothing has started yet
    await act(async () => {
      await vi.advanceTimersByTimeAsync(12000)
    })
    expect(bar()?.getAttribute('data-state')).toBe('ready')
    // the bar is decoration; the link's accessible name stays clean
    expect(screen.getByRole('link', { name: 'Play as my cat' })).toBeTruthy()
  })
})
