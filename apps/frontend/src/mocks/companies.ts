export type CompanyQuote = {
  ticker: string
  name: string
  sector: string
  country: string
  last: number
  changePct: number
  volume: number
  valueM: number
  validated: boolean
  blurb: string
  spark30: number[]
  yearHigh: number
  yearLow: number
  yearReturnPct: number | null
}

export type CompanyRatio = {
  id: string
  label: string
  value: string | null
  unavailableReason?: string
  period: string
  hint: string
}

export type FinancialYear = {
  year: number
  revenue: string
  ebit: string
  netIncome: string
  equity: string
  eps: string
  dps: string
}

export type DividendRow = {
  year: number
  dps: string
  exDate: string
  payDate: string
  refPrice: string
  yieldPct: string | null
}

export type CompanyNote = {
  id: string
  type: 'Analyse' | 'Leçon apprise'
  date: string
  title: string
  body: string
}

export type CompanyProfile = {
  ticker: string
  keyFigures: {
    revenue: string
    netIncome: string
    eps: string
    dps: string
    marketCap: string
    shares: string
  }
  ratios: CompanyRatio[]
  statements: FinancialYear[]
  dividends: DividendRow[]
  noDividend2025?: boolean
  notes: CompanyNote[]
}

function spark(seed: number): number[] {
  const values: number[] = []
  let current = 100 + (seed % 40)
  for (let i = 0; i < 30; i += 1) {
    current += ((seed + i) % 7) - 3
    values.push(Math.round(current * 10) / 10)
  }
  return values
}

export const marketSession = {
  asOf: '4 déc. 2026',
  source: 'BOC BRVM',
  label: 'À jour · séance du 4 déc. 2026',
}

export const companies: CompanyQuote[] = [
  {
    ticker: 'SNTS',
    name: 'Sonatel',
    sector: 'Télécoms',
    country: 'Sénégal',
    last: 25_400,
    changePct: 1.2,
    volume: 42_350,
    valueM: 1075.7,
    validated: true,
    blurb:
      'Opérateur télécoms leader au Sénégal, présent aussi en Guinée, Mali, Guinée-Bissau et Sierra Leone.',
    spark30: spark(12),
    yearHigh: 27_200,
    yearLow: 21_800,
    yearReturnPct: 8.4,
  },
  {
    ticker: 'ORAC',
    name: "Orange Côte d'Ivoire",
    sector: 'Télécoms',
    country: "Côte d'Ivoire",
    last: 14_850,
    changePct: -0.67,
    volume: 18_220,
    valueM: 270.6,
    validated: true,
    blurb: 'Filiale ivoirienne du groupe Orange, télécoms et services numériques.',
    spark30: spark(21),
    yearHigh: 16_100,
    yearLow: 13_200,
    yearReturnPct: 3.1,
  },
  {
    ticker: 'SGBC',
    name: 'Société Générale CI',
    sector: 'Banques',
    country: "Côte d'Ivoire",
    last: 28_000,
    changePct: 0,
    volume: 6_410,
    valueM: 179.5,
    validated: true,
    blurb: 'Banque universelle cotée à Abidjan, filiale du groupe Société Générale.',
    spark30: spark(8),
    yearHigh: 30_500,
    yearLow: 24_900,
    yearReturnPct: 5.2,
  },
  {
    ticker: 'ETIT',
    name: 'Ecobank Transnational',
    sector: 'Banques',
    country: 'Togo',
    last: 18,
    changePct: 0.55,
    volume: 1_250_000,
    valueM: 22.5,
    validated: true,
    blurb: 'Holding bancaire panafricaine dont le siège est à Lomé.',
    spark30: spark(33),
    yearHigh: 22,
    yearLow: 15,
    yearReturnPct: -4.2,
  },
  {
    ticker: 'BOAS',
    name: 'Bank of Africa Sénégal',
    sector: 'Banques',
    country: 'Sénégal',
    last: 5_450,
    changePct: 0.92,
    volume: 9_870,
    valueM: 53.8,
    validated: true,
    blurb: 'Banque du réseau Bank of Africa au Sénégal.',
    spark30: spark(17),
    yearHigh: 5_900,
    yearLow: 4_800,
    yearReturnPct: 6.0,
  },
  {
    ticker: 'SIBC',
    name: 'BHCI',
    sector: 'Banques',
    country: "Côte d'Ivoire",
    last: 4_200,
    changePct: -1.18,
    volume: 4_120,
    valueM: 17.3,
    validated: true,
    blurb: 'Banque de l’Habitat de Côte d’Ivoire.',
    spark30: spark(5),
    yearHigh: 4_850,
    yearLow: 3_900,
    yearReturnPct: -2.4,
  },
  {
    ticker: 'TTLC',
    name: 'TotalEnergies Marketing CI',
    sector: 'Énergie',
    country: "Côte d'Ivoire",
    last: 2_450,
    changePct: 0.41,
    volume: 11_300,
    valueM: 27.7,
    validated: true,
    blurb: 'Distribution de produits pétroliers en Côte d’Ivoire.',
    spark30: spark(29),
    yearHigh: 2_700,
    yearLow: 2_150,
    yearReturnPct: 1.8,
  },
  {
    ticker: 'ECOC',
    name: 'Ecobank Côte d’Ivoire',
    sector: 'Banques',
    country: "Côte d'Ivoire",
    last: 7_800,
    changePct: 2.1,
    volume: 15_600,
    valueM: 121.7,
    validated: false,
    blurb: 'Filiale ivoirienne d’Ecobank.',
    spark30: spark(41),
    yearHigh: 8_200,
    yearLow: 6_400,
    yearReturnPct: 9.5,
  },
  {
    ticker: 'ONTBF',
    name: 'Onatel Burkina',
    sector: 'Télécoms',
    country: 'Burkina Faso',
    last: 3_150,
    changePct: -0.32,
    volume: 7_540,
    valueM: 23.8,
    validated: true,
    blurb: 'Opérateur historique des télécoms au Burkina Faso.',
    spark30: spark(14),
    yearHigh: 3_500,
    yearLow: 2_900,
    yearReturnPct: 0.7,
  },
  {
    ticker: 'BOABF',
    name: 'Bank of Africa Burkina',
    sector: 'Banques',
    country: 'Burkina Faso',
    last: 4_780,
    changePct: 0.63,
    volume: 3_980,
    valueM: 19.0,
    validated: true,
    blurb: 'Banque du réseau BOA au Burkina Faso.',
    spark30: spark(19),
    yearHigh: 5_100,
    yearLow: 4_200,
    yearReturnPct: 4.4,
  },
  {
    ticker: 'SPHC',
    name: 'SAPH',
    sector: 'Agro-industrie',
    country: "Côte d'Ivoire",
    last: 6_050,
    changePct: 1.51,
    volume: 5_210,
    valueM: 31.5,
    validated: true,
    blurb: 'Société Agricole de Produits Hévéicoles.',
    spark30: spark(26),
    yearHigh: 6_600,
    yearLow: 5_200,
    yearReturnPct: 7.2,
  },
  {
    ticker: 'PALC',
    name: 'Palm Côte d’Ivoire',
    sector: 'Agro-industrie',
    country: "Côte d'Ivoire",
    last: 8_900,
    changePct: -0.89,
    volume: 2_740,
    valueM: 24.4,
    validated: true,
    blurb: 'Acteur de la filière palmier à huile en Côte d’Ivoire.',
    spark30: spark(37),
    yearHigh: 9_800,
    yearLow: 7_500,
    yearReturnPct: -1.1,
  },
]

export const sectors = [
  'Tous',
  ...Array.from(new Set(companies.map((c) => c.sector))).sort(),
]

export const countries = [
  'Tous',
  ...Array.from(new Set(companies.map((c) => c.country))).sort(),
]

export function getCompany(ticker: string): CompanyQuote | undefined {
  return companies.find(
    (company) => company.ticker.toUpperCase() === ticker.toUpperCase(),
  )
}

export function formatFcfa(value: number): string {
  return value.toLocaleString('fr-FR')
}

const defaultNotes: CompanyNote[] = [
  {
    id: 'n1',
    type: 'Analyse',
    date: '28 nov. 2026',
    title: 'Pourquoi je suis SNTS',
    body: 'Dividende régulier et liquidité correcte sur la cote. À croiser avec le PER sectoriel.',
  },
  {
    id: 'n2',
    type: 'Leçon apprise',
    date: '2 déc. 2026',
    title: 'Ne pas confondre rendement et qualité',
    body: 'Un rendement élevé peut cacher un cours qui a déjà baissé. Toujours lire la provenance.',
  },
]

export const companyProfiles: Record<string, CompanyProfile> = {
  SNTS: {
    ticker: 'SNTS',
    keyFigures: {
      revenue: '1 482 Md FCFA',
      netIncome: '221 Md FCFA',
      eps: '2 695 FCFA',
      dps: '1 740 FCFA',
      marketCap: '3 210 Md FCFA',
      shares: '126,4 M',
    },
    ratios: [
      {
        id: 'per',
        label: 'PER',
        value: '9,42×',
        period: '2025',
        hint: 'Cours / bénéfice par action',
      },
      {
        id: 'div',
        label: 'Rendement du dividende',
        value: '6,85 %',
        period: '2025',
        hint: 'Dividende / cours de référence',
      },
      {
        id: 'roe',
        label: 'ROE',
        value: '20,1 %',
        period: '2025',
        hint: 'Résultat net / capitaux propres',
      },
      {
        id: 'growth',
        label: 'Croissance du CA',
        value: '+6,4 %',
        period: '2024→2025',
        hint: 'Variation annuelle du chiffre d’affaires',
      },
      {
        id: 'margin',
        label: 'Marge nette',
        value: '14,9 %',
        period: '2025',
        hint: 'Résultat net / chiffre d’affaires',
      },
    ],
    statements: [
      {
        year: 2025,
        revenue: '1 482',
        ebit: '312',
        netIncome: '221',
        equity: '1 098',
        eps: '2 695',
        dps: '1 740',
      },
      {
        year: 2024,
        revenue: '1 393',
        ebit: '298',
        netIncome: '210',
        equity: '1 012',
        eps: '2 560',
        dps: '1 650',
      },
      {
        year: 2023,
        revenue: '1 310',
        ebit: '275',
        netIncome: '198',
        equity: '940',
        eps: '2 410',
        dps: '1 520',
      },
      {
        year: 2022,
        revenue: '1 245',
        ebit: '260',
        netIncome: '185',
        equity: '880',
        eps: '2 250',
        dps: '1 400',
      },
      {
        year: 2021,
        revenue: '1 180',
        ebit: '248',
        netIncome: '172',
        equity: '820',
        eps: '2 100',
        dps: '1 300',
      },
    ],
    dividends: [
      {
        year: 2025,
        dps: '1 740',
        exDate: '12 déc. 2026',
        payDate: '28 déc. 2026',
        refPrice: '25 400',
        yieldPct: '6,85 %',
      },
      {
        year: 2024,
        dps: '1 650',
        exDate: '10 déc. 2025',
        payDate: '27 déc. 2025',
        refPrice: '23 800',
        yieldPct: '6,93 %',
      },
      {
        year: 2023,
        dps: '1 520',
        exDate: '8 déc. 2024',
        payDate: '22 déc. 2024',
        refPrice: '22 100',
        yieldPct: '6,88 %',
      },
    ],
    notes: defaultNotes,
  },
  ETIT: {
    ticker: 'ETIT',
    keyFigures: {
      revenue: '—',
      netIncome: '—',
      eps: 'Indisponible',
      dps: '0,45',
      marketCap: '445 Md FCFA',
      shares: '24,7 Md',
    },
    ratios: [
      {
        id: 'per',
        label: 'PER',
        value: null,
        unavailableReason: 'Bénéfice par action indisponible pour 2025.',
        period: '2025',
        hint: 'Cours / bénéfice par action',
      },
      {
        id: 'div',
        label: 'Rendement du dividende',
        value: '2,50 %',
        period: '2025',
        hint: 'Dividende / cours de référence',
      },
      {
        id: 'roe',
        label: 'ROE',
        value: '11,2 %',
        period: '2025',
        hint: 'Résultat net / capitaux propres',
      },
      {
        id: 'growth',
        label: 'Croissance du CA',
        value: '+3,1 %',
        period: '2024→2025',
        hint: 'Variation annuelle du chiffre d’affaires',
      },
      {
        id: 'margin',
        label: 'Marge nette',
        value: '8,4 %',
        period: '2025',
        hint: 'Résultat net / chiffre d’affaires',
      },
    ],
    statements: [
      {
        year: 2025,
        revenue: '—',
        ebit: '—',
        netIncome: '—',
        equity: '—',
        eps: '—',
        dps: '0,45',
      },
    ],
    dividends: [
      {
        year: 2025,
        dps: '0,45',
        exDate: '15 jan. 2027',
        payDate: '30 jan. 2027',
        refPrice: '18',
        yieldPct: '2,50 %',
      },
    ],
    notes: [],
  },
  PALC: {
    ticker: 'PALC',
    keyFigures: {
      revenue: '312 Md FCFA',
      netIncome: '18 Md FCFA',
      eps: '420 FCFA',
      dps: '0 FCFA',
      marketCap: '178 Md FCFA',
      shares: '20 M',
    },
    ratios: [
      {
        id: 'per',
        label: 'PER',
        value: '21,2×',
        period: '2025',
        hint: 'Cours / bénéfice par action',
      },
      {
        id: 'div',
        label: 'Rendement du dividende',
        value: '0 %',
        period: '2025',
        hint: 'Aucun dividende voté pour 2025',
      },
      {
        id: 'roe',
        label: 'ROE',
        value: '7,8 %',
        period: '2025',
        hint: 'Résultat net / capitaux propres',
      },
      {
        id: 'growth',
        label: 'Croissance du CA',
        value: '-2,1 %',
        period: '2024→2025',
        hint: 'Variation annuelle du chiffre d’affaires',
      },
      {
        id: 'margin',
        label: 'Marge nette',
        value: '5,8 %',
        period: '2025',
        hint: 'Résultat net / chiffre d’affaires',
      },
    ],
    statements: [
      {
        year: 2025,
        revenue: '312',
        ebit: '28',
        netIncome: '18',
        equity: '230',
        eps: '420',
        dps: '0',
      },
      {
        year: 2024,
        revenue: '319',
        ebit: '34',
        netIncome: '22',
        equity: '220',
        eps: '510',
        dps: '250',
      },
    ],
    dividends: [
      {
        year: 2025,
        dps: '0',
        exDate: '—',
        payDate: '—',
        refPrice: '8 900',
        yieldPct: null,
      },
      {
        year: 2024,
        dps: '250',
        exDate: '5 juin 2025',
        payDate: '20 juin 2025',
        refPrice: '9 200',
        yieldPct: '2,72 %',
      },
    ],
    noDividend2025: true,
    notes: [],
  },
}

export function getProfile(ticker: string): CompanyProfile {
  const upper = ticker.toUpperCase()
  if (companyProfiles[upper]) {
    return companyProfiles[upper]
  }

  const company = getCompany(upper)
  return {
    ticker: upper,
    keyFigures: {
      revenue: '—',
      netIncome: '—',
      eps: '—',
      dps: '—',
      marketCap: '—',
      shares: '—',
    },
    ratios: [
      {
        id: 'per',
        label: 'PER',
        value: '—',
        period: '2025',
        hint: 'Données de démonstration incomplètes',
      },
    ],
    statements: [],
    dividends: [],
    notes: company
      ? []
      : [],
  }
}
