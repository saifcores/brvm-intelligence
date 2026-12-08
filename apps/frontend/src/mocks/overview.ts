import type { FreshnessStatus } from "./session";

export type IndexQuote = {
  id: string;
  name: string;
  value: string;
  change: number;
};

export type WatchlistRow = {
  ticker: string;
  name: string;
  last: string;
  change: number;
};

export type UpcomingEvent = {
  id: string;
  date: string;
  label: string;
  kind: string;
};

export const overviewFreshness = {
  status: "current" as FreshnessStatus,
  label: "À jour · séance du 4 déc. 2026",
  source: "BOC BRVM",
  asOf: "4 déc. 2026",
};

export const staleFreshness = {
  status: "stale" as FreshnessStatus,
  label: "Ancienne · 3 jours",
  source: "BOC BRVM",
  asOf: "1er déc. 2026",
  daysLate: 3,
};

export const indexQuotes: IndexQuote[] = [
  { id: "composite", name: "BRVM Composite", value: "214,32", change: 0.42 },
  { id: "brvm30", name: "BRVM 30", value: "105,18", change: 0.21 },
  { id: "prestige", name: "BRVM Prestige", value: "98,74", change: -0.15 },
];

export const watchlistSummary = {
  count: 4,
  up: 2,
  down: 1,
  flat: 1,
  tickers: ["SNTS", "ORAC", "SGBC", "ETIT"],
};

export const portfolioSummary = {
  value: "1 048 250 FCFA",
  change: 4.83,
  since: "depuis le 12 nov. 2026",
  realized: "+18 400 FCFA",
  latent: "+29 850 FCFA",
  dividends: "+0 FCFA",
  fees: "1 200 FCFA",
};

export const lessonResume = {
  level: "Niveau débutant",
  title: "Comprendre un dividende",
  progress: 62,
  eta: "≈ 8 min restantes",
  note: "Quiz à la fin de la leçon",
};

export const watchlistRows: WatchlistRow[] = [
  {
    ticker: "SNTS",
    name: "Sonatel",
    last: "25 400",
    change: 1.2,
  },
  {
    ticker: "ORAC",
    name: "Orange Côte d'Ivoire",
    last: "14 850",
    change: -0.67,
  },
  {
    ticker: "SGBC",
    name: "Société Générale CI",
    last: "28 000",
    change: 0,
  },
  {
    ticker: "ETIT",
    name: "Ecobank Transnational",
    last: "18",
    change: 0.55,
  },
];

export const upcomingEvents: UpcomingEvent[] = [
  {
    id: "1",
    date: "11 déc.",
    label: "SGBC · détachement dividende",
    kind: "Dividende",
  },
  {
    id: "2",
    date: "15 déc.",
    label: "Relire ma note sur SIBC",
    kind: "Journal",
  },
  {
    id: "3",
    date: "19 déc.",
    label: "SGBC · paiement dividende",
    kind: "Dividende",
  },
];
