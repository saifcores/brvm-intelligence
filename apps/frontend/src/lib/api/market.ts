import { apiRequest } from "./client";

export type DataCategory = "official" | "imported" | "calculated" | "fictive";
export type ImportBatchStatus = "applied" | "partial" | "failed";
export type Freshness = "current" | "stale" | "historical";

const DATA_CATEGORY_LABELS: Record<DataCategory, string> = {
  official: "officiel",
  imported: "importé",
  calculated: "calculé",
  fictive: "fictif",
};

export function dataCategoryLabel(category: DataCategory): string {
  return DATA_CATEGORY_LABELS[category];
}

export function formatDataSourceLabel(
  code: string,
  category: DataCategory,
): string {
  return `${code} · ${dataCategoryLabel(category)}`;
}

export type ImportBatchResponse = {
  id: string;
  fileName: string;
  contentChecksum: string;
  status: ImportBatchStatus;
  acceptedCount: number;
  rejectedCount: number;
  importedAt: string;
  alreadyProcessed: boolean;
  dataSource: { code: string; category: DataCategory };
  issues: { rowNumber: number; reason: string }[];
};

export type ImportListItem = {
  id: string;
  fileName: string;
  status: ImportBatchStatus;
  acceptedCount: number;
  rejectedCount: number;
  importedAt: string;
  contentChecksumShort: string;
};

export type Instrument = {
  id: string;
  symbol: string;
  name: string | null;
  createdAt: string;
};

export type PriceBar = {
  sessionDate: string;
  close: string;
  volume: string | null;
  currency: string;
  source: { code: string; category: DataCategory };
  importDate: string;
  validationStatus: "valid";
  freshness: Freshness;
};

export type InstrumentPricesResponse = {
  instrument: { id: string; symbol: string; name: string | null };
  bars: PriceBar[];
};

export async function postImport(
  file: File,
  signal?: AbortSignal,
): Promise<ImportBatchResponse> {
  const body = new FormData();
  body.append("file", file);
  return apiRequest<ImportBatchResponse>("/market/imports", {
    method: "POST",
    body,
    signal,
  });
}

export async function listImports(
  limit = 50,
  signal?: AbortSignal,
): Promise<ImportListItem[]> {
  return apiRequest<ImportListItem[]>(`/market/imports?limit=${limit}`, {
    signal,
  });
}

export async function getImport(
  id: string,
  signal?: AbortSignal,
): Promise<ImportBatchResponse> {
  return apiRequest<ImportBatchResponse>(`/market/imports/${id}`, { signal });
}

export async function listInstruments(
  signal?: AbortSignal,
): Promise<Instrument[]> {
  return apiRequest<Instrument[]>("/market/instruments", { signal });
}

export async function listPrices(
  instrumentId: string,
  range?: { from?: string; to?: string },
  signal?: AbortSignal,
): Promise<InstrumentPricesResponse> {
  const params = new URLSearchParams();
  if (range?.from) {
    params.set("from", range.from);
  }
  if (range?.to) {
    params.set("to", range.to);
  }
  const query = params.toString();
  const path = query
    ? `/market/instruments/${instrumentId}/prices?${query}`
    : `/market/instruments/${instrumentId}/prices`;
  return apiRequest<InstrumentPricesResponse>(path, { signal });
}
