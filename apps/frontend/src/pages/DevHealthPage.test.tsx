import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DevHealthPage } from './DevHealthPage'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('DevHealthPage', () => {
  it('shows the API as available when health is ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: 'ok', database: 'up' }),
      }),
    )

    render(<DevHealthPage />)

    expect(
      await screen.findByText('API disponible, base de données joignable.'),
    ).toBeTruthy()
  })

  it('shows an error when the API is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ status: 'error', database: 'down' }),
      }),
    )

    render(<DevHealthPage />)

    expect(
      await screen.findByText('API ou base de données indisponible.'),
    ).toBeTruthy()
  })
})
