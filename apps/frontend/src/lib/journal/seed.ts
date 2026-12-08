import type { JournalEntry, JournalState } from './types'

export function createSeedJournal(): JournalState {
  const entries: JournalEntry[] = [
    {
      id: 'j-snts-per',
      kind: 'analysis',
      title: 'Pourquoi le PER de Sonatel est si bas ?',
      ticker: 'SNTS',
      date: '2026-12-04',
      thesis:
        'Le bénéfice 2025 inclut peut-être un élément exceptionnel. À vérifier dans le rapport annuel avant de conclure.',
      risks: 'Conclure trop vite sur une « bonne affaire » sans lire les annexes.',
      invalidate: 'Le rapport annuel confirme un bénéfice récurrent solide.',
      createdAt: '2026-12-04T10:00:00.000Z',
      updatedAt: '2026-12-04T10:00:00.000Z',
    },
    {
      id: 'j-sibc-sell',
      kind: 'sell',
      title: 'Vente de 5 actions SIBC',
      ticker: 'SIBC',
      date: '2026-11-06',
      thesis:
        'Je prends une partie du gain pour voir comment se calcule le réalisé.',
      risks: 'Rater une poursuite de hausse après résultats.',
      invalidate: 'Les prochains résultats dépassent nettement mon scénario.',
      linkedTradeLabel: 'Vente simulée · 5 × 5 800 FCFA',
      simulated: true,
      priceAtNote: 5800,
      createdAt: '2026-11-06T14:00:00.000Z',
      updatedAt: '2026-11-06T14:00:00.000Z',
    },
    {
      id: 'j-yield-lesson',
      kind: 'lesson',
      title: 'Le rendement baisse quand le cours monte',
      date: '2026-11-14',
      thesis:
        'Même si le dividende augmente, le rendement peut baisser : tout dépend du prix payé.',
      risks: 'Comparer des montants de dividende sans regarder le cours.',
      invalidate: '',
      createdAt: '2026-11-14T09:00:00.000Z',
      updatedAt: '2026-11-14T09:00:00.000Z',
    },
    {
      id: 'j-sibc-reinforce',
      kind: 'buy',
      title: 'Renforcer SIBC après les résultats semestriels',
      ticker: 'SIBC',
      date: '2026-10-02',
      thesis:
        'Le produit net bancaire de SIBC progresse depuis trois semestres et le coût du risque reste stable. Je renforce pour observer l’effet d’un second achat sur mon prix moyen pondéré.',
      risks:
        'Une banque très exposée à un seul pays. Le cours a déjà monté de 20 % en un an : je paie plus cher qu’au premier achat.',
      invalidate:
        'Une hausse nette des créances douteuses dans les prochains résultats.',
      reviewOn: '2026-12-15',
      reviewNotes:
        'La thèse tient : les créances douteuses n’ont pas bougé. J’ai surtout appris que mon second achat, plus cher, a relevé mon prix moyen de 5 000 à 5 333 FCFA.',
      reviewedAt: undefined,
      linkedTradeLabel: 'Achat simulé · 2 oct. 2026 · 5 × 6 000 FCFA',
      simulated: true,
      priceAtNote: 6000,
      createdAt: '2026-10-02T15:12:00.000Z',
      updatedAt: '2026-10-02T15:12:00.000Z',
    },
    {
      id: 'j-sibc-first',
      kind: 'buy',
      title: 'Premier achat : 10 actions SIBC',
      ticker: 'SIBC',
      date: '2026-09-15',
      thesis:
        'Banque ivoirienne, dividende régulier, activité que je comprends. Je commence petit.',
      risks: 'Concentration trop rapide si j’ajoute d’autres lignes bancaires.',
      invalidate: 'Le dividende est coupé ou le PNB recule deux semestres de suite.',
      linkedTradeLabel: 'Achat simulé · 10 × 5 000 FCFA',
      simulated: true,
      priceAtNote: 5000,
      createdAt: '2026-09-15T11:00:00.000Z',
      updatedAt: '2026-09-15T11:00:00.000Z',
    },
  ]

  return { entries }
}

export function emptyJournal(): JournalState {
  return { entries: [] }
}
