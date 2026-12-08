import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ThemeProvider, useTheme } from './theme'

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button type="button" onClick={toggleTheme}>
      {theme}
    </button>
  )
}

describe('ThemeProvider', () => {
  it('toggles between light and dark and updates data-theme', async () => {
    const user = userEvent.setup()
    document.documentElement.removeAttribute('data-theme')

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    )

    const button = screen.getByRole('button')
    const initial = button.textContent
    expect(initial === 'light' || initial === 'dark').toBe(true)
    expect(document.documentElement.getAttribute('data-theme')).toBe(initial)

    await user.click(button)

    const next = initial === 'light' ? 'dark' : 'light'
    expect(button.textContent).toBe(next)
    expect(document.documentElement.getAttribute('data-theme')).toBe(next)
  })
})
