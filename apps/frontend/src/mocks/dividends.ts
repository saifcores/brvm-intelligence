export type DividendEventKind = "ex" | "pay";

export type DividendEventStatus =
  | "confirmed"
  | "unconfirmed"
  | "watchlist"
  | "none";

export type DividendCalendarEvent = {
  id: string;
  /** ISO date YYYY-MM-DD */
  date: string;
  ticker: string;
  name: string;
  kind: DividendEventKind;
  amountPerShare: number | null;
  status: DividendEventStatus;
  note?: string;
  announcedOn?: string;
};

export type NoDividendCompany = {
  ticker: string;
  name: string;
  reason: string;
};

/** Décembre 2026 — aligns with L6 design artboards. */
export const dividendEvents: DividendCalendarEvent[] = [
  {
    id: "ecoc-ex",
    date: "2026-12-09",
    ticker: "ECOC",
    name: "Ecobank Côte d’Ivoire",
    kind: "ex",
    amountPerShare: 310,
    status: "unconfirmed",
    note: "Ecobank Côte d’Ivoire a annoncé un détachement autour du 9 déc. 2026, sans date officielle. On l’affiche en pointillé jusqu’à confirmation dans le BOC.",
    announcedOn: "21 nov. 2026",
  },
  {
    id: "sgbc-ex",
    date: "2026-12-11",
    ticker: "SGBC",
    name: "Société Générale Côte d’Ivoire",
    kind: "ex",
    amountPerShare: 1980,
    status: "watchlist",
  },
  {
    id: "ecoc-pay",
    date: "2026-12-17",
    ticker: "ECOC",
    name: "Ecobank Côte d’Ivoire",
    kind: "pay",
    amountPerShare: 310,
    status: "unconfirmed",
  },
  {
    id: "sgbc-pay",
    date: "2026-12-19",
    ticker: "SGBC",
    name: "Société Générale Côte d’Ivoire",
    kind: "pay",
    amountPerShare: 1980,
    status: "watchlist",
  },
  {
    id: "ontbf-ex",
    date: "2026-12-22",
    ticker: "ONTBF",
    name: "Onatel Burkina",
    kind: "ex",
    amountPerShare: 170,
    status: "confirmed",
  },
  {
    id: "ontbf-pay",
    date: "2026-12-30",
    ticker: "ONTBF",
    name: "Onatel Burkina",
    kind: "pay",
    amountPerShare: 170,
    status: "confirmed",
  },
];

export const noDividendCompanies: NoDividendCompany[] = [
  {
    ticker: "PALC",
    name: "Palm Côte d’Ivoire",
    reason: "Aucun dividende au titre de l’exercice 2025.",
  },
];

export const dividendsMeta = {
  asOf: "4 déc. 2026",
  source: "communiqués des sociétés",
  monthLabel: "Décembre 2026",
  month: 11, // 0-indexed December
  year: 2026,
  sinceLabel: "Depuis le 15 sept. 2026",
};

export function kindLabel(kind: DividendEventKind): string {
  return kind === "ex" ? "Détachement" : "Paiement";
}

export function statusLabel(status: DividendEventStatus): string {
  switch (status) {
    case "unconfirmed":
      return "À confirmer";
    case "watchlist":
      return "Dans ta liste";
    case "confirmed":
      return "Confirmé";
    default:
      return "";
  }
}

export function formatShortDate(iso: string): string {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDayMonth(iso: string): string {
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
}

export function eventsForMonth(
  year: number,
  monthIndex: number,
): DividendCalendarEvent[] {
  return dividendEvents.filter((event) => {
    const date = new Date(`${event.date}T12:00:00`);
    return date.getFullYear() === year && date.getMonth() === monthIndex;
  });
}

export function nextPaymentEvent(
  afterIso = "2026-12-04",
): DividendCalendarEvent | undefined {
  const upcoming = dividendEvents.filter(
    (event) => event.kind === "pay" && event.date >= afterIso,
  );
  return (
    upcoming.find((event) => event.status !== "unconfirmed") ?? upcoming[0]
  );
}
