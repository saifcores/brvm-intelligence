import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createSeedJournal, emptyJournal } from './seed'
import { loadJournal, saveJournal } from './storage'
import type { JournalDraft, JournalEntry, JournalState } from './types'

type JournalContextValue = {
  entries: JournalEntry[]
  getEntry: (id: string) => JournalEntry | undefined
  createEntry: (draft: JournalDraft) => JournalEntry
  updateEntry: (id: string, patch: Partial<JournalEntry>) => void
  saveReview: (id: string, reviewNotes: string, nextReviewOn?: string) => void
  resetToSeed: () => void
  clearAll: () => void
}

const JournalContext = createContext<JournalContextValue | null>(null)

function newId() {
  return `j-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function JournalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<JournalState>(
    () => loadJournal() ?? createSeedJournal(),
  )

  const persist = useCallback((next: JournalState) => {
    setState(next)
    saveJournal(next)
  }, [])

  const getEntry = useCallback(
    (id: string) => state.entries.find((entry) => entry.id === id),
    [state.entries],
  )

  const createEntry = useCallback(
    (draft: JournalDraft) => {
      const now = new Date().toISOString()
      const entry: JournalEntry = {
        id: newId(),
        kind: draft.kind,
        title: draft.title.trim() || 'Sans titre',
        ticker: draft.ticker.trim().toUpperCase() || undefined,
        date: now.slice(0, 10),
        thesis: draft.thesis.trim(),
        risks: draft.risks.trim(),
        invalidate: draft.invalidate.trim(),
        reviewOn: draft.reviewOn || undefined,
        linkedTradeLabel: draft.linkedTradeLabel.trim() || undefined,
        simulated: draft.simulated,
        priceAtNote: draft.priceAtNote
          ? Number(draft.priceAtNote.replace(',', '.'))
          : undefined,
        createdAt: now,
        updatedAt: now,
      }
      persist({ entries: [entry, ...state.entries] })
      return entry
    },
    [state.entries, persist],
  )

  const updateEntry = useCallback(
    (id: string, patch: Partial<JournalEntry>) => {
      persist({
        entries: state.entries.map((entry) =>
          entry.id === id
            ? { ...entry, ...patch, updatedAt: new Date().toISOString() }
            : entry,
        ),
      })
    },
    [state.entries, persist],
  )

  const saveReview = useCallback(
    (id: string, reviewNotes: string, nextReviewOn?: string) => {
      updateEntry(id, {
        reviewNotes: reviewNotes.trim(),
        reviewedAt: new Date().toISOString(),
        reviewOn: nextReviewOn || undefined,
      })
    },
    [updateEntry],
  )

  const resetToSeed = useCallback(() => {
    persist(createSeedJournal())
  }, [persist])

  const clearAll = useCallback(() => {
    persist(emptyJournal())
  }, [persist])

  const value = useMemo(
    () => ({
      entries: state.entries,
      getEntry,
      createEntry,
      updateEntry,
      saveReview,
      resetToSeed,
      clearAll,
    }),
    [
      state.entries,
      getEntry,
      createEntry,
      updateEntry,
      saveReview,
      resetToSeed,
      clearAll,
    ],
  )

  return (
    <JournalContext.Provider value={value}>{children}</JournalContext.Provider>
  )
}

export function useJournal() {
  const ctx = useContext(JournalContext)
  if (!ctx) {
    throw new Error('useJournal must be used within JournalProvider')
  }
  return ctx
}

export function kindLabel(kind: JournalEntry['kind']): string {
  switch (kind) {
    case 'buy':
      return 'Achat simulé'
    case 'sell':
      return 'Vente simulée'
    case 'analysis':
      return 'Analyse'
    case 'lesson':
      return 'Leçon apprise'
  }
}

export function formatJournalDate(iso: string): string {
  const date = new Date(`${iso}T12:00:00`)
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  })
}

export function monthHeading(iso: string): string {
  const date = new Date(`${iso}T12:00:00`)
  const label = date.toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
}
