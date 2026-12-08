import type { PortfolioState } from './types'

const STORAGE_KEY = 'brvm.portfolio'

export function loadPortfolio(): PortfolioState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }
    return JSON.parse(raw) as PortfolioState
  } catch {
    return null
  }
}

export function savePortfolio(state: PortfolioState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
}

export function clearPortfolio() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
