import type { ImportJournalEntry } from '../../mocks/data'

export type DataState = {
  imports: ImportJournalEntry[]
}

export type ValidatedImportInput = {
  fileName: string
  sessionDate: string
  sessionLabel: string
  linesLabel: string
  result: ImportJournalEntry['result']
  resultLabel: string
}
