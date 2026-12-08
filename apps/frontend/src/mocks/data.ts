export type ImportResultKind = 'complete' | 'pending' | 'partial'

export type ImportJournalEntry = {
  id: string
  importedAt: string
  importedAtLabel: string
  fileName: string
  sessionDate: string
  sessionLabel: string
  linesLabel: string
  result: ImportResultKind
  resultLabel: string
  by: string
}

export type DataSource = {
  id: string
  name: string
  formats: string
  nature: string
  frequency: string
  lastUpdateLabel: string
}

export type CalendarDayStatus =
  | 'validated'
  | 'pending'
  | 'missing'
  | 'closed'
  | 'empty'

export type CalendarDay = {
  iso: string | null
  day: number | null
  status: CalendarDayStatus
}

export type PendingValidation = {
  id: string
  title: string
  detail: string
  statusLabel: string
}

export type MissingSession = {
  iso: string
  label: string
  hint: string
}

export type PreviewControl =
  | 'ok'
  | 'unknown_symbol'
  | 'missing_price'
  | 'duplicate'

export type PreviewRow = {
  id: string
  symbol: string
  company: string
  close: string
  volume: string
  control: PreviewControl
  controlLabel: string
  line?: number
  action?: string
}

export type ParsedImport =
  | {
      status: 'unreadable'
      fileName: string
      message: string
    }
  | {
      status: 'preview'
      fileName: string
      format: 'pdf' | 'csv'
      sessionDateRead: string
      sessionLabelRead: string
      rows: PreviewRow[]
      stats: { total: number; valid: number; anomalies: number }
    }

export const dataMeta = {
  roleLabel: 'Administrateur',
  lastSession: {
    iso: '2026-12-04',
    label: '4 déc. 2026',
    statusLabel: 'Validée',
    sourceLabel: 'BOC PDF · importé le 5 déc. à 8 h 10',
  },
  calendarRangeLabel: '5 nov. → 4 déc. 2026',
  expectedSessionIso: '2026-12-04',
  expectedSessionLabel: '4 déc. 2026',
  operator: 'Saifoulaye D.',
}

export const pendingValidation: PendingValidation = {
  id: 'pending-ecoc',
  title: 'Cotations en attente de validation',
  detail: 'ECOC, séance du 3 déc. 2026',
  statusLabel: 'Non validée',
}

export const missingSession: MissingSession = {
  iso: '2026-11-27',
  label: '27 nov. 2026',
  hint: 'Jour ouvré sans bulletin importé',
}

export const seedImportJournal: ImportJournalEntry[] = [
  {
    id: 'imp-1',
    importedAt: '2026-12-05T08:10:00',
    importedAtLabel: '5 déc. 2026 · 8 h 10',
    fileName: 'boc_20261204.pdf',
    sessionDate: '2026-12-04',
    sessionLabel: '4 déc. 2026',
    linesLabel: '46',
    result: 'complete',
    resultLabel: 'Complet',
    by: 'Saifoulaye D.',
  },
  {
    id: 'imp-2',
    importedAt: '2026-12-04T08:02:00',
    importedAtLabel: '4 déc. 2026 · 8 h 02',
    fileName: 'boc_20261203.pdf',
    sessionDate: '2026-12-03',
    sessionLabel: '3 déc. 2026',
    linesLabel: '46 · 1 en attente',
    result: 'pending',
    resultLabel: 'À valider',
    by: 'Saifoulaye D.',
  },
  {
    id: 'imp-3',
    importedAt: '2026-12-03T08:15:00',
    importedAtLabel: '3 déc. 2026 · 8 h 15',
    fileName: 'cours_20261202.csv',
    sessionDate: '2026-12-02',
    sessionLabel: '2 déc. 2026',
    linesLabel: '43 sur 46',
    result: 'partial',
    resultLabel: 'Partiel',
    by: 'Saifoulaye D.',
  },
  {
    id: 'imp-4',
    importedAt: '2026-12-02T08:05:00',
    importedAtLabel: '2 déc. 2026 · 8 h 05',
    fileName: 'boc_20261201.pdf',
    sessionDate: '2026-12-01',
    sessionLabel: '1 déc. 2026',
    linesLabel: '46',
    result: 'complete',
    resultLabel: 'Complet',
    by: 'Saifoulaye D.',
  },
]

export const dataSources: DataSource[] = [
  {
    id: 'boc',
    name: 'Bulletin officiel de la cote (BRVM)',
    formats: 'PDF, CSV',
    nature: 'Officielle',
    frequency: 'Chaque séance',
    lastUpdateLabel: '4 déc. 2026',
  },
  {
    id: 'annual',
    name: 'Rapports annuels des sociétés',
    formats: 'PDF',
    nature: 'Officielle',
    frequency: 'Annuelle',
    lastUpdateLabel: '30 avr. 2026',
  },
]

/** 30 derniers jours ending 4 déc. 2026 — grid starts Monday 5 nov. */
export const calendarDays: CalendarDay[] = [
  { iso: null, day: null, status: 'empty' },
  { iso: null, day: null, status: 'empty' },
  { iso: null, day: null, status: 'empty' },
  { iso: '2026-11-05', day: 5, status: 'validated' },
  { iso: '2026-11-06', day: 6, status: 'validated' },
  { iso: '2026-11-07', day: 7, status: 'closed' },
  { iso: '2026-11-08', day: 8, status: 'closed' },
  { iso: '2026-11-09', day: 9, status: 'validated' },
  { iso: '2026-11-10', day: 10, status: 'validated' },
  { iso: '2026-11-11', day: 11, status: 'validated' },
  { iso: '2026-11-12', day: 12, status: 'validated' },
  { iso: '2026-11-13', day: 13, status: 'validated' },
  { iso: '2026-11-14', day: 14, status: 'closed' },
  { iso: '2026-11-15', day: 15, status: 'closed' },
  { iso: '2026-11-16', day: 16, status: 'validated' },
  { iso: '2026-11-17', day: 17, status: 'validated' },
  { iso: '2026-11-18', day: 18, status: 'validated' },
  { iso: '2026-11-19', day: 19, status: 'validated' },
  { iso: '2026-11-20', day: 20, status: 'validated' },
  { iso: '2026-11-21', day: 21, status: 'closed' },
  { iso: '2026-11-22', day: 22, status: 'closed' },
  { iso: '2026-11-23', day: 23, status: 'validated' },
  { iso: '2026-11-24', day: 24, status: 'validated' },
  { iso: '2026-11-25', day: 25, status: 'validated' },
  { iso: '2026-11-26', day: 26, status: 'validated' },
  { iso: '2026-11-27', day: 27, status: 'missing' },
  { iso: '2026-11-28', day: 28, status: 'closed' },
  { iso: '2026-11-29', day: 29, status: 'closed' },
  { iso: '2026-11-30', day: 30, status: 'validated' },
  { iso: '2026-12-01', day: 1, status: 'validated' },
  { iso: '2026-12-02', day: 2, status: 'pending' },
  { iso: '2026-12-03', day: 3, status: 'pending' },
  { iso: '2026-12-04', day: 4, status: 'validated' },
]

export const previewRows: PreviewRow[] = [
  {
    id: 'r1',
    symbol: 'SNTS',
    company: 'Sonatel',
    close: '25\u202f400',
    volume: '4\u202f812',
    control: 'ok',
    controlLabel: 'OK',
    line: 1,
  },
  {
    id: 'r2',
    symbol: 'SNTZ',
    company: '—',
    close: '25\u202f400',
    volume: '12',
    control: 'unknown_symbol',
    controlLabel: 'Symbole inconnu',
    line: 2,
    action: 'Associer à une société',
  },
  {
    id: 'r3',
    symbol: 'ORAC',
    company: "Orange Côte d'Ivoire",
    close: '14\u202f850',
    volume: '1\u202f206',
    control: 'ok',
    controlLabel: 'OK',
    line: 3,
  },
  {
    id: 'r4',
    symbol: 'PALC',
    company: "Palm Côte d'Ivoire",
    close: 'vide',
    volume: '—',
    control: 'missing_price',
    controlLabel: 'Prix manquant',
    line: 4,
    action: 'Saisir le cours',
  },
  {
    id: 'r5',
    symbol: 'SGBC',
    company: "Société Générale Côte d'Ivoire",
    close: '28\u202f000',
    volume: '372',
    control: 'ok',
    controlLabel: 'OK',
    line: 5,
  },
  {
    id: 'r6',
    symbol: 'SGBC',
    company: "Société Générale Côte d'Ivoire",
    close: '28\u202f000',
    volume: '372',
    control: 'duplicate',
    controlLabel: 'Doublon de la ligne 5',
    line: 6,
    action: 'Ignorée automatiquement',
  },
  {
    id: 'r7',
    symbol: 'SIBC',
    company: 'Société Ivoirienne de Banque',
    close: '5\u202f800',
    volume: '2\u202f140',
    control: 'ok',
    controlLabel: 'OK',
    line: 7,
  },
]

export function anomalyRows(rows: PreviewRow[] = previewRows): PreviewRow[] {
  return rows.filter((row) => row.control !== 'ok')
}

export function parseImportFile(fileName: string): ParsedImport {
  const lower = fileName.toLowerCase()
  const isCsv = lower.endsWith('.csv')
  const looksUnreadable =
    lower.includes('illisible') ||
    lower.includes('scan') ||
    lower.includes('20261127')

  if (looksUnreadable) {
    return {
      status: 'unreadable',
      fileName,
      message: `${fileName} semble être une image scannée : aucun tableau de cotation n'y a été trouvé. Essaie le PDF d'origine publié par la BRVM, ou un CSV.`,
    }
  }

  if (isCsv && lower.includes('clean')) {
    const cleanRows = previewRows.filter((row) => row.control === 'ok')
    return {
      status: 'preview',
      fileName,
      format: 'csv',
      sessionDateRead: dataMeta.expectedSessionIso,
      sessionLabelRead: dataMeta.expectedSessionLabel,
      rows: cleanRows,
      stats: {
        total: cleanRows.length,
        valid: cleanRows.length,
        anomalies: 0,
      },
    }
  }

  return {
    status: 'preview',
    fileName,
    format: isCsv ? 'csv' : 'pdf',
    sessionDateRead: '2026-12-03',
    sessionLabelRead: '3 déc. 2026',
    rows: previewRows,
    stats: { total: 46, valid: 43, anomalies: 3 },
  }
}
