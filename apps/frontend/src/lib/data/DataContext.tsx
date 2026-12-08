import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { ImportJournalEntry } from '../../mocks/data'
import { dataMeta } from '../../mocks/data'
import { createSeedDataState, emptyDataState } from './seed'
import { loadDataState, saveDataState } from './storage'
import type { DataState, ValidatedImportInput } from './types'

type DataContextValue = {
  imports: ImportJournalEntry[]
  recordImport: (input: ValidatedImportInput) => ImportJournalEntry
  resetToSeed: () => void
  clearAll: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

function newId() {
  return `imp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function formatImportedAtLabel(iso: string): string {
  const date = new Date(iso)
  const day = date.getDate()
  const months = [
    'janv.',
    'févr.',
    'mars',
    'avr.',
    'mai',
    'juin',
    'juil.',
    'août',
    'sept.',
    'oct.',
    'nov.',
    'déc.',
  ]
  const month = months[date.getMonth()] ?? ''
  const year = date.getFullYear()
  const hours = date.getHours()
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${day} ${month} ${year} · ${hours} h ${minutes}`
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>(
    () => loadDataState() ?? createSeedDataState(),
  )

  const persist = useCallback((next: DataState) => {
    setState(next)
    saveDataState(next)
  }, [])

  const recordImport = useCallback(
    (input: ValidatedImportInput) => {
      const now = new Date().toISOString()
      const entry: ImportJournalEntry = {
        id: newId(),
        importedAt: now,
        importedAtLabel: formatImportedAtLabel(now),
        fileName: input.fileName,
        sessionDate: input.sessionDate,
        sessionLabel: input.sessionLabel,
        linesLabel: input.linesLabel,
        result: input.result,
        resultLabel: input.resultLabel,
        by: dataMeta.operator,
      }
      persist({ imports: [entry, ...state.imports] })
      return entry
    },
    [persist, state.imports],
  )

  const resetToSeed = useCallback(() => {
    persist(createSeedDataState())
  }, [persist])

  const clearAll = useCallback(() => {
    persist(emptyDataState())
  }, [persist])

  const value = useMemo(
    () => ({
      imports: state.imports,
      recordImport,
      resetToSeed,
      clearAll,
    }),
    [state.imports, recordImport, resetToSeed, clearAll],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) {
    throw new Error('useData must be used within DataProvider')
  }
  return ctx
}
