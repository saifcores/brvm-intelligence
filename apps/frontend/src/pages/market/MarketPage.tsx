import { useMemo, useState } from "react";
import { Sparkline } from "../../components/market/Sparkline";
import {
  Button,
  EmptyState,
  FreshnessBadge,
  PriceChange,
  ProvenanceChip,
} from "../../components/ui";
import { useWatchlist } from "../../lib/watchlist";
import {
  companies,
  countries,
  formatFcfa,
  marketSession,
  sectors,
  type CompanyQuote,
} from "../../mocks/companies";
import { MarketPanel } from "./MarketPanel";
import styles from "./market.module.css";

export function MarketPage() {
  const { isWatched, toggle, tickers } = useWatchlist();
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("Tous");
  const [country, setCountry] = useState("Tous");
  const [watchlistOnly, setWatchlistOnly] = useState(false);
  const [density, setDensity] = useState<"comfortable" | "compact">(
    "comfortable",
  );
  const [selected, setSelected] = useState<string | null>(null);

  const rows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const watched = new Set(tickers);
    const filtered = companies.filter((company) => {
      if (sector !== "Tous" && company.sector !== sector) {
        return false;
      }
      if (country !== "Tous" && company.country !== country) {
        return false;
      }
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

    return [...filtered].sort((a, b) => b.changePct - a.changePct);
  }, [query, sector, country, watchlistOnly, tickers]);

  const selectedCompany =
    companies.find((company) => company.ticker === selected) ?? null;

  function clearFilters() {
    setQuery("");
    setSector("Tous");
    setCountry("Tous");
    setWatchlistOnly(false);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Market</h1>
          <p className={styles.subtitle}>
            La cote complète de la séance du {marketSession.asOf}, au cours de
            clôture.
          </p>
        </div>
        <div className={styles.meta}>
          <FreshnessBadge status="current" label={marketSession.label} />
          <ProvenanceChip
            source={marketSession.source}
            asOf={`${marketSession.asOf} · Officielle`}
          />
        </div>
      </header>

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
        <label className={styles.field}>
          <span className={styles.fieldLabel}>Secteur</span>
          <select
            className={styles.select}
            value={sector}
            onChange={(event) => setSector(event.target.value)}
          >
            {sectors.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>Pays</span>
          <select
            className={styles.select}
            value={country}
            onChange={(event) => setCountry(event.target.value)}
          >
            {countries.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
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

      <p className={styles.footer}>Trier : Plus fortes hausses de la séance</p>

      <div
        className={[
          styles.layout,
          selectedCompany ? styles.layoutWithPanel : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {rows.length === 0 ? (
          <EmptyState
            title="Aucune société ne correspond"
            description={`Aucun résultat pour « ${query || "…"} » avec les filtres Secteur : ${sector} et Pays : ${country}.`}
            action={
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Button variant="secondary" onClick={clearFilters}>
                  Effacer les filtres
                </Button>
                <Button onClick={clearFilters}>Voir toute la cote</Button>
              </div>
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
              <caption className="sr-only">
                Cote de la séance du {marketSession.asOf}
              </caption>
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
                  <th scope="col" className={styles.right}>
                    Valeur échangée
                  </th>
                  <th scope="col">30 séances</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((company) => (
                  <MarketRow
                    key={company.ticker}
                    company={company}
                    selected={selected === company.ticker}
                    watched={isWatched(company.ticker)}
                    onSelect={() => setSelected(company.ticker)}
                    onToggleWatch={() => toggle(company.ticker)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedCompany ? (
          <MarketPanel
            company={selectedCompany}
            onClose={() => setSelected(null)}
          />
        ) : null}
      </div>

      <p className={styles.footer}>
        Source : {marketSession.source} · séance du {marketSession.asOf} · cours
        en FCFA · valeur échangée en millions de FCFA. Données de démonstration.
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
  company: CompanyQuote;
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
          {!company.validated ? (
            <span
              style={{
                marginLeft: 8,
                fontSize: 11,
                color: "var(--color-text-muted)",
              }}
            >
              Non validée
            </span>
          ) : null}
        </button>
      </td>
      <td>
        <button type="button" className={styles.rowButton} onClick={onSelect}>
          {company.name}
        </button>
      </td>
      <td>{company.sector}</td>
      <td>{company.country}</td>
      <td className={styles.right}>{formatFcfa(company.last)}</td>
      <td className={styles.right}>
        <PriceChange value={company.changePct} />
      </td>
      <td className={styles.right}>{formatFcfa(company.volume)}</td>
      <td className={styles.right}>
        {company.valueM.toLocaleString("fr-FR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })}
      </td>
      <td>
        <Sparkline values={company.spark30} positive={company.changePct >= 0} />
      </td>
    </tr>
  );
}
