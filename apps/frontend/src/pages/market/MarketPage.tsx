import { useEffect, useMemo, useState } from "react";
import { Sparkline } from "../../components/market/Sparkline";
import {
  Button,
  EmptyState,
  FreshnessBadge,
  PriceChange,
  ProvenanceChip,
} from "../../components/ui";
import { formatDataSourceLabel } from "../../lib/api/market";
import {
  freshnessLabel,
  useMarketData,
  type MarketListRow,
} from "../../lib/market/useMarketData";
import { useWatchlist } from "../../lib/watchlist";
import { formatFcfa } from "../../mocks/companies";
import { MarketPanel } from "./MarketPanel";
import styles from "./market.module.css";

export function MarketPage() {
  const { isWatched, toggle, tickers } = useWatchlist();
  const {
    mode,
    rows: marketRows,
    isLoading,
    error,
    sessionLabel,
    sourceLabel,
    asOf,
    loadPrices,
    getPrices,
  } = useMarketData();

  const [query, setQuery] = useState("");
  const [watchlistOnly, setWatchlistOnly] = useState(false);
  const [density, setDensity] = useState<"comfortable" | "compact">(
    "comfortable",
  );
  const [selected, setSelected] = useState<string | null>(null);

  const rows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const watched = new Set(tickers);
    const filtered = marketRows.filter((company) => {
      if (watchlistOnly && !watched.has(company.ticker)) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      return (
        company.ticker.toLowerCase().includes(normalized) ||
        company.name.toLowerCase().includes(normalized)
      );
    });

    return [...filtered].sort((a, b) => {
      const aChange = a.changePct ?? Number.NEGATIVE_INFINITY;
      const bChange = b.changePct ?? Number.NEGATIVE_INFINITY;
      return bChange - aChange;
    });
  }, [marketRows, query, watchlistOnly, tickers]);

  const selectedRow =
    marketRows.find((company) => company.id === selected) ?? null;

  useEffect(() => {
    if (!selectedRow || mode !== "api") {
      return;
    }
    void loadPrices(selectedRow.id).catch(() => {
      // Panel shows empty/error state via missing prices.
    });
  }, [selectedRow, mode, loadPrices]);

  function clearFilters() {
    setQuery("");
    setWatchlistOnly(false);
  }

  const selectedPrices = selectedRow ? getPrices(selectedRow.id) : null;
  const lastBar =
    selectedPrices?.bars[selectedPrices.bars.length - 1] ?? undefined;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Marché</h1>
          <p className={styles.subtitle}>
            {mode === "api"
              ? "Instruments et cours importés — fin de séance uniquement, jamais du temps réel."
              : `La cote de démonstration (fictive) · séance du ${asOf}.`}
          </p>
        </div>
        <div className={styles.meta}>
          <FreshnessBadge
            status={
              lastBar?.freshness === "current"
                ? "current"
                : lastBar?.freshness === "stale"
                  ? "stale"
                  : "stale"
            }
            label={lastBar ? freshnessLabel(lastBar.freshness) : sessionLabel}
          />
          <ProvenanceChip
            source={
              lastBar
                ? formatDataSourceLabel(
                    lastBar.source.code,
                    lastBar.source.category,
                  )
                : sourceLabel
            }
            asOf={`${asOf} · Fin de séance`}
          />
        </div>
      </header>

      {mode === "demo" ? (
        <div className={styles.banner} role="status">
          <p className={styles.bannerTitle}>
            Données de démonstration (fictives)
          </p>
          <p className={styles.bannerBody}>
            {error ??
              "L'API marché est indisponible. Ces cotations ne sont pas officielles."}
          </p>
        </div>
      ) : null}

      {isLoading ? (
        <p className={styles.footer} role="status">
          Chargement des instruments…
        </p>
      ) : null}

      <div className={styles.toolbar}>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>Rechercher une société</span>
          <input
            className={styles.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Symbole ou société"
          />
        </label>
        <label className={styles.toggleRow}>
          <input
            type="checkbox"
            checked={watchlistOnly}
            onChange={(event) => setWatchlistOnly(event.target.checked)}
          />
          Ma liste seulement
        </label>
        <div className={styles.density} role="group" aria-label="Densité">
          <button
            type="button"
            className={
              density === "comfortable" ? styles.densityActive : undefined
            }
            onClick={() => setDensity("comfortable")}
          >
            Confortable
          </button>
          <button
            type="button"
            className={density === "compact" ? styles.densityActive : undefined}
            onClick={() => setDensity("compact")}
          >
            Compacte
          </button>
        </div>
      </div>

      <div
        className={[styles.layout, selectedRow ? styles.layoutWithPanel : ""]
          .filter(Boolean)
          .join(" ")}
      >
        {rows.length === 0 ? (
          <EmptyState
            title="Aucune société ne correspond"
            description={`Aucun résultat pour « ${query || "…"} ».`}
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Effacer les filtres
              </Button>
            }
          />
        ) : (
          <div className={styles.tableWrap}>
            <table
              className={[
                styles.table,
                density === "compact" ? styles.tableCompact : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <caption className="sr-only">Cote de marché</caption>
              <thead>
                <tr>
                  <th scope="col">Ma liste</th>
                  <th scope="col">Symbole</th>
                  <th scope="col">Société</th>
                  <th scope="col">Secteur</th>
                  <th scope="col">Pays</th>
                  <th scope="col" className={styles.right}>
                    Dernier cours
                  </th>
                  <th scope="col" className={styles.right}>
                    Variation
                  </th>
                  <th scope="col" className={styles.right}>
                    Volume
                  </th>
                  <th scope="col">30 séances</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((company) => (
                  <MarketRow
                    key={company.id}
                    company={company}
                    selected={selected === company.id}
                    watched={isWatched(company.ticker)}
                    onSelect={() => setSelected(company.id)}
                    onToggleWatch={() => toggle(company.ticker)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedRow ? (
          <MarketPanel
            row={selectedRow}
            prices={selectedPrices}
            sourceLabel={sourceLabel}
            onClose={() => setSelected(null)}
          />
        ) : null}
      </div>

      <p className={styles.footer}>
        Source : {sourceLabel} · {asOf} · cours en FCFA · fin de séance
        uniquement
        {mode === "demo" ? " · données fictives" : " · données importées"}.
      </p>
    </div>
  );
}

function MarketRow({
  company,
  selected,
  watched,
  onSelect,
  onToggleWatch,
}: {
  company: MarketListRow;
  selected: boolean;
  watched: boolean;
  onSelect: () => void;
  onToggleWatch: () => void;
}) {
  return (
    <tr className={selected ? styles.rowSelected : undefined}>
      <td>
        <button
          type="button"
          className={[styles.star, watched ? styles.starActive : ""]
            .filter(Boolean)
            .join(" ")}
          aria-label={
            watched
              ? `Retirer ${company.ticker} de ma liste`
              : `Ajouter ${company.ticker} à ma liste`
          }
          onClick={(event) => {
            event.stopPropagation();
            onToggleWatch();
          }}
        >
          ★
        </button>
      </td>
      <td>
        <button type="button" className={styles.rowButton} onClick={onSelect}>
          <span className={styles.mono}>{company.ticker}</span>
        </button>
      </td>
      <td>
        <button type="button" className={styles.rowButton} onClick={onSelect}>
          {company.name}
        </button>
      </td>
      <td>{company.sector}</td>
      <td>{company.country}</td>
      <td className={styles.right}>
        {company.last === null ? "—" : formatFcfa(company.last)}
      </td>
      <td className={styles.right}>
        {company.changePct === null ? (
          "—"
        ) : (
          <PriceChange value={company.changePct} />
        )}
      </td>
      <td className={styles.right}>
        {company.volume === null ? "—" : formatFcfa(company.volume)}
      </td>
      <td>
        {company.spark30.length > 1 ? (
          <Sparkline
            values={company.spark30}
            positive={(company.changePct ?? 0) >= 0}
          />
        ) : (
          "—"
        )}
      </td>
    </tr>
  );
}
