import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '../auth/AuthContext'
import {
  applyBuy,
  applySell,
  computeSnapshot,
  createEmptyPortfolio,
  type PortfolioSnapshot,
} from './compute'
import { loadPortfolio, savePortfolio } from './storage'
import type { BuyInput, PortfolioState, SellInput } from './types'

type PortfolioContextValue = {
  state: PortfolioState
  snapshot: PortfolioSnapshot
  buy: (input: BuyInput) => { ok: true } | { ok: false; error: string }
  sell: (input: SellInput) => { ok: true } | { ok: false; error: string }
  reset: () => void
  setValuationMode: (mode: PortfolioState['valuationMode']) => void
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null)

function resolveInitial(
  saved: PortfolioState | null,
  virtualCapital: number | null,
): PortfolioState {
  if (saved) {
    return saved
  }
  return createEmptyPortfolio(virtualCapital ?? 1_000_000)
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const { onboarding } = useAuth()
  const [state, setState] = useState<PortfolioState>(() =>
    resolveInitial(loadPortfolio(), onboarding.virtualCapital),
  )

  const persist = useCallback((next: PortfolioState) => {
    setState(next)
    savePortfolio(next)
  }, [])

  const buy = useCallback(
    (input: BuyInput) => {
      const result = applyBuy(state, input)
      if (!result.ok) {
        return result
      }
      persist(result.state)
      return { ok: true as const }
    },
    [state, persist],
  )

  const sell = useCallback(
    (input: SellInput) => {
      const result = applySell(state, input)
      if (!result.ok) {
        return result
      }
      persist(result.state)
      return { ok: true as const }
    },
    [state, persist],
  )

  const reset = useCallback(() => {
    const next = createEmptyPortfolio(
      onboarding.virtualCapital ?? state.initialCapital,
    )
    persist(next)
  }, [onboarding.virtualCapital, state.initialCapital, persist])

  const setValuationMode = useCallback(
    (mode: PortfolioState['valuationMode']) => {
      persist({ ...state, valuationMode: mode })
    },
    [state, persist],
  )

  const snapshot = useMemo(() => computeSnapshot(state), [state])

  const value = useMemo(
    () => ({
      state,
      snapshot,
      buy,
      sell,
      reset,
      setValuationMode,
    }),
    [state, snapshot, buy, sell, reset, setValuationMode],
  )

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio(): PortfolioContextValue {
  const context = useContext(PortfolioContext)
  if (!context) {
    throw new Error('usePortfolio must be used within PortfolioProvider')
  }
  return context
}
