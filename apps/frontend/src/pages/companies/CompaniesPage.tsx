import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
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
} from "../../mocks/companies";
import styles from "./companies.module.css";

export function CompaniesPage() {
  const navigate = useNavigate();
  const { isWatched, toggle } = useWatchlist();
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("Tous");
  const [sector, setSector] = useState("Tous");

  const rows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return companies.filter((company) => {
      if (country !== "Tous" && company.country !== country) {
        return false;
      }
      if (sector !== "Tous" && company.sector !== sector) {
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
  }, [query, country, sector]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Companies</h1>
          <p className={styles.subtitle}>
            Les sociétés cotées à la BRVM, pays par pays et secteur par secteur.
          </p>
        </div>
        <div className={styles.meta}>
          <FreshnessBadge status="current" label={marketSession.label} />
          <ProvenanceChip
            source={marketSession.source}
            asOf={marketSession.asOf}
          />
        </div>
      </header>

      <div className={styles.toolbar}>
        <input
          className={styles.search}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher"
          aria-label="Rechercher"
        />
        <div className={styles.chips} role="group" aria-label="Pays">
          {countries.map((item) => (
            <button
              key={item}
              type="button"
              className={[
                styles.chip,
                country === item ? styles.chipActive : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => setCountry(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className={styles.chips} role="group" aria-label="Secteur">
          {sectors.map((item) => (
            <button
              key={item}
              type="button"
              className={[styles.chip, sector === item ? styles.chipActive : ""]
                .filter(Boolean)
                .join(" ")}
              onClick={() => setSector(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="Aucune société"
          description="Aucun résultat pour ces filtres. Élargis la recherche ou réinitialise les puces."
        />
      ) : (
        <div className={styles.grid}>
          {rows.map((company) => {
            const watched = isWatched(company.ticker);
            return (
              <div key={company.ticker} className={styles.card}>
                <div className={styles.cardTop}>
                  <button
                    type="button"
                    onClick={() => navigate(`/companies/${company.ticker}`)}
                    style={{
                      flex: 1,
                      border: 0,
                      background: "transparent",
                      padding: 0,
                      textAlign: "left",
                      font: "inherit",
                      color: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    <div className={styles.ticker}>{company.ticker}</div>
                    <h2 className={styles.name}>{company.name}</h2>
                    <p className={styles.cardMeta}>
                      {company.country} · {company.sector}
                    </p>
                    <div>
                      <strong>{formatFcfa(company.last)} FCFA</strong>{" "}
                      <PriceChange value={company.changePct} />
                    </div>
                    <p className={styles.cardMeta}>
                      Clôture du {marketSession.asOf}
                    </p>
                  </button>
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
                    onClick={() => toggle(company.ticker)}
                  >
                    ★
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
