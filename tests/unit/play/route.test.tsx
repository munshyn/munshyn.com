import { render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

vi.mock('next/dynamic', () => ({ default: () => () => null }))

import { PlayClient, hasWebGL } from '@/components/play/PlayClient'

afterEach(() => {
  vi.restoreAllMocks()
})

test('hasWebGL is false when no context can be created', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  expect(hasWebGL()).toBe(false)
})

test('no webgl shows the fallback with a résumé link', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  render(<PlayClient />)
  expect(screen.getByText("Your browser can't show the 3D town.")).toBeInTheDocument()
  const link = screen.getByRole('link', { name: 'Read the résumé' })
  expect(link).toHaveAttribute('href', '/resume')
  expect(document.querySelector('#game-root')).toHaveAttribute('data-state', 'no-webgl')
})

test('the page has an h1, a skip-to-résumé link and a labelled game region', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  render(<PlayClient />)
  expect(screen.getByRole('heading', { level: 1, name: "Block Town, Husny Musharraf's portfolio" })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'The résumé has the same content' })).toHaveAttribute('href', '/resume')
  expect(screen.getByRole('region', { name: '3D town' })).toHaveAttribute('id', 'game-root')
})
