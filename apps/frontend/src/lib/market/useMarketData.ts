import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../api/client";
import {
  listInstruments,
  listPrices,
  type Freshness,
  type Instrument,
  type InstrumentPricesResponse,
  type PriceBar,
} from "../api/market";
import {
  companies,
  marketSession,
  type CompanyQuote,
} from "../../mocks/companies";

export type MarketSourceMode = "api" | "demo";

export type MarketListRow = {
  id: string;
  ticker: string;
  name: string;
  sector: string;
  country: string;
  last: number | null;
  changePct: number | null;
  volume: number | null;
  valueM: number;
  spark30: number[];
  validated: boolean;
  quote: CompanyQuote | null;
};

export function useMarketData() {
  const [mode, setMode] = useState<MarketSourceMode>("demo");
  const [rows, setRows] = useState<MarketListRow[]>(() =>
    companies.map(mapMockCompany),
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pricesById, setPricesById] = useState<
    Record<string, InstrumentPricesResponse>
  >({});

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const instruments = await listInstruments();
      setRows(instruments.map(mapInstrument));
      setMode("api");
      setPricesById({});
    } catch (cause) {
      setMode("demo");
      setRows(companies.map(mapMockCompany));
      setError(
        cause instanceof ApiError
          ? cause.message
          : "API indisponible — cote de démonstration (fictive).",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const loadPrices = useCallback(
    async (instrumentId: string) => {
      if (pricesById[instrumentId]) {
        return pricesById[instrumentId];
      }
      const response = await listPrices(instrumentId);
      setPricesById((current) => ({ ...current, [instrumentId]: response }));
      setRows((current) =>
        current.map((row) =>
          row.id === instrumentId
            ? enrichRowWithPrices(row, response.bars)
            : row,
        ),
      );
      return response;
    },
    [pricesById],
  );

  return {
    mode,
    rows,
    isLoading,
    error,
    sessionLabel:
      mode === "api" ? "Cours importés (fin de séance)" : marketSession.label,
    sourceLabel: mode === "api" ? "csv_eod · importé" : marketSession.source,
    asOf:
      mode === "api"
        ? (latestSessionAcross(pricesById) ?? "—")
        : marketSession.asOf,
    refresh,
    loadPrices,
    getPrices: (id: string) => pricesById[id] ?? null,
  };
}

function mapMockCompany(company: CompanyQuote): MarketListRow {
  return {
    id: company.ticker,
    ticker: company.ticker,
    name: company.name,
    sector: company.sector,
    country: company.country,
    last: company.last,
    changePct: company.changePct,
    volume: company.volume,
    valueM: company.valueM,
    spark30: company.spark30,
    validated: company.validated,
    quote: company,
  };
}

function mapInstrument(instrument: Instrument): MarketListRow {
  return {
    id: instrument.id,
    ticker: instrument.symbol,
    name: instrument.name ?? instrument.symbol,
    sector: "n/d",
    country: "n/d",
    last: null,
    changePct: null,
    volume: null,
    valueM: 0,
    spark30: [],
    validated: true,
    quote: null,
  };
}

function enrichRowWithPrices(
  row: MarketListRow,
  bars: PriceBar[],
): MarketListRow {
  if (bars.length === 0) {
    return row;
  }
  const lastBar = bars[bars.length - 1]!;
  const prev = bars.length > 1 ? bars[bars.length - 2] : undefined;
  const last = Number(lastBar.close);
  const prevClose = prev ? Number(prev.close) : null;
  const changePct =
    prevClose && prevClose !== 0
      ? ((last - prevClose) / prevClose) * 100
      : null;
  return {
    ...row,
    last,
    changePct,
    volume: lastBar.volume === null ? null : Number(lastBar.volume),
    spark30: bars.slice(-30).map((bar) => Number(bar.close)),
  };
}

function latestSessionAcross(
  pricesById: Record<string, InstrumentPricesResponse>,
): string | null {
  let latest: string | null = null;
  for (const response of Object.values(pricesById)) {
    const last = response.bars[response.bars.length - 1];
    if (!last) {
      continue;
    }
    if (!latest || last.sessionDate > latest) {
      latest = last.sessionDate;
    }
  }
  return latest;
}

export function freshnessLabel(freshness: Freshness | undefined): string {
  if (freshness === "current") {
    return "Séance du jour";
  }
  if (freshness === "stale") {
    return "Séance récente";
  }
  if (freshness === "historical") {
    return "Historique";
  }
  return "Fin de séance";
}
