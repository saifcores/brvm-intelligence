import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FreshnessBadge } from './FreshnessBadge'

describe('FreshnessBadge', () => {
  it('shows the default label for current freshness', () => {
    render(<FreshnessBadge status="current" />)
    expect(screen.getByText('À jour')).toBeTruthy()
  })

  it('allows an override label', () => {
    render(<FreshnessBadge status="stale" label="Séance du 1er déc." />)
    expect(screen.getByText('Séance du 1er déc.')).toBeTruthy()
  })
})
