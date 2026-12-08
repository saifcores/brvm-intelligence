export type FreshnessStatus =
  | 'current'
  | 'delayed'
  | 'stale'
  | 'unvalidated'

export type NavItem = {
  id: string
  label: string
  path: string
  badge?: string
  group: 'primary' | 'secondary'
  mobile?: boolean
}

export const sessionFreshness: {
  status: FreshnessStatus
  label: string
  source: string
  asOf: string
} = {
  status: 'current',
  label: 'À jour',
  source: 'BOC BRVM',
  asOf: '4 déc. 2026',
}

export const navItems: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    path: '/',
    group: 'primary',
    mobile: true,
  },
  {
    id: 'academy',
    label: 'Academy',
    path: '/academy',
    group: 'primary',
    mobile: true,
  },
  {
    id: 'market',
    label: 'Market',
    path: '/market',
    group: 'primary',
    mobile: true,
  },
  {
    id: 'companies',
    label: 'Companies',
    path: '/companies',
    group: 'primary',
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    path: '/portfolio',
    badge: 'Simulé',
    group: 'primary',
    mobile: true,
  },
  {
    id: 'dividends',
    label: 'Dividends',
    path: '/dividends',
    group: 'secondary',
  },
  {
    id: 'journal',
    label: 'Journal',
    path: '/journal',
    group: 'secondary',
  },
  {
    id: 'glossary',
    label: 'Glossaire',
    path: '/glossary',
    group: 'secondary',
  },
  {
    id: 'data',
    label: 'Données',
    path: '/data',
    group: 'secondary',
  },
  {
    id: 'settings',
    label: 'Paramètres',
    path: '/settings',
    group: 'secondary',
  },
]

export const mobilePlusItems: NavItem[] = navItems.filter(
  (item) => item.id === 'companies' || item.group === 'secondary',
)
