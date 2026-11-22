import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

test('renders a display-font paragraph', () => {
  render(<p className="font-display">x</p>)
  expect(screen.getByText('x')).toBeInTheDocument()
})
