import type { AcademyProgressState } from './types'

const STORAGE_KEY = 'brvm.academy'

export function loadAcademyProgress(): AcademyProgressState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }
    return JSON.parse(raw) as AcademyProgressState
  } catch {
    return null
  }
}

export function saveAcademyProgress(state: AcademyProgressState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
}

export function clearAcademyProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
