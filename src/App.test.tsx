import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('renders the app title', () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /PWA Store Starter/i }),
    ).toBeDefined()
  })

  it('shows the configured features', () => {
    render(<App />)
    expect(screen.getByText(/service worker/i)).toBeDefined()
  })
})
