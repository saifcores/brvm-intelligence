import type { JournalState } from './types'

const STORAGE_KEY = 'brvm.journal'

export function loadJournal(): JournalState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }
    return JSON.parse(raw) as JournalState
  } catch {
    return null
  }
}

export function saveJournal(state: JournalState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
}

export function clearJournal() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
