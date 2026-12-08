export type JournalEntryKind = "buy" | "sell" | "analysis" | "lesson";

export type JournalEntry = {
  id: string;
  kind: JournalEntryKind;
  title: string;
  ticker?: string;
  /** ISO date of the decision / note */
  date: string;
  thesis: string;
  risks: string;
  invalidate: string;
  /** Date ISO pour le rappel vue d'ensemble */
  reviewOn?: string;
  reviewNotes?: string;
  reviewedAt?: string;
  linkedTradeLabel?: string;
  simulated?: boolean;
  priceAtNote?: number;
  createdAt: string;
  updatedAt: string;
};

export type JournalState = {
  entries: JournalEntry[];
};

export type JournalDraft = {
  kind: JournalEntryKind;
  title: string;
  ticker: string;
  thesis: string;
  risks: string;
  invalidate: string;
  reviewOn: string;
  linkedTradeLabel: string;
  simulated: boolean;
  priceAtNote: string;
};
