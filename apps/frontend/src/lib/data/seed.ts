import { seedImportJournal } from '../../mocks/data'
import type { DataState } from './types'

export function createSeedDataState(): DataState {
  return {
    imports: seedImportJournal.map((entry) => ({ ...entry })),
  }
}

export function emptyDataState(): DataState {
  return { imports: [] }
}
