import type { DataState } from './types'

const STORAGE_KEY = 'brvm.data'

export function loadDataState(): DataState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }
    return JSON.parse(raw) as DataState
  } catch {
    return null
  }
}

export function saveDataState(state: DataState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
}

export function clearDataState() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
