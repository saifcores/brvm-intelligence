import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const STORAGE_KEY = 'brvm.watchlist'
const DEFAULT = ['SNTS', 'ORAC', 'SGBC', 'ETIT']

type WatchlistContextValue = {
  tickers: string[]
  isWatched: (ticker: string) => boolean
  toggle: (ticker: string) => void
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null)

function loadWatchlist(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return [...DEFAULT]
    }
    const parsed = JSON.parse(raw) as string[]
    return Array.isArray(parsed) ? parsed : [...DEFAULT]
  } catch {
    return [...DEFAULT]
  }
}

function saveWatchlist(tickers: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickers))
  } catch {
    // ignore
  }
}

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [tickers, setTickers] = useState<string[]>(() => loadWatchlist())

  const toggle = useCallback((ticker: string) => {
    const upper = ticker.toUpperCase()
    setTickers((current) => {
      const next = current.includes(upper)
        ? current.filter((item) => item !== upper)
        : [...current, upper]
      saveWatchlist(next)
      return next
    })
  }, [])

  const isWatched = useCallback(
    (ticker: string) => tickers.includes(ticker.toUpperCase()),
    [tickers],
  )

  const value = useMemo(
    () => ({ tickers, isWatched, toggle }),
    [tickers, isWatched, toggle],
  )

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  )
}

export function useWatchlist(): WatchlistContextValue {
  const context = useContext(WatchlistContext)
  if (!context) {
    throw new Error('useWatchlist must be used within WatchlistProvider')
  }
  return context
}
