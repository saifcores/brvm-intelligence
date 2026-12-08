import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, EmptyState, SimulatedBadge } from "../../components/ui";
import {
  formatJournalDate,
  kindLabel,
  monthHeading,
  useJournal,
} from "../../lib/journal/JournalContext";
import type { JournalEntryKind } from "../../lib/journal/types";
import styles from "./journal.module.css";

const FILTERS: Array<{ id: "all" | JournalEntryKind; label: string }> = [
  { id: "all", label: "Tous" },
  { id: "buy", label: "Achat simulé" },
  { id: "sell", label: "Vente simulée" },
  { id: "analysis", label: "Analyse" },
  { id: "lesson", label: "Leçon apprise" },
];

export function JournalPage() {
  const navigate = useNavigate();
  const { entries } = useJournal();
  const [filter, setFilter] = useState<"all" | JournalEntryKind>("all");
  const [tickerFilter, setTickerFilter] = useState("all");

  const tickers = useMemo(() => {
    const set = new Set<string>();
    for (const entry of entries) {
      if (entry.ticker) {
        set.add(entry.ticker);
      }
    }
    return [...set].sort();
  }, [entries]);

  const filtered = useMemo(() => {
    return entries.filter((entry) => {
      if (filter !== "all" && entry.kind !== filter) {
        return false;
      }
      if (tickerFilter !== "all" && entry.ticker !== tickerFilter) {
        return false;
      }
      return true;
    });
  }, [entries, filter, tickerFilter]);

  const groups = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const entry of filtered) {
      const key = monthHeading(entry.date);
      const list = map.get(key) ?? [];
      list.push(entry);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [filtered]);

  if (entries.length === 0) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Journal</h1>
            <p className={styles.subtitle}>Ton journal est vide</p>
          </div>
        </header>
        <EmptyState
          title="Noter pourquoi tu prends une décision"
          description="Puis te relire plus tard, c’est ce qui transforme une simulation en apprentissage."
        />
        <div className={styles.template}>
          <div>
            <h3>Ma thèse</h3>
            <p>Pourquoi cette décision, en quelques phrases.</p>
          </div>
          <div>
            <h3>Les risques que je vois</h3>
            <p>Ce qui pourrait mal tourner.</p>
          </div>
          <div>
            <h3>Ce qui me ferait changer d’avis</h3>
            <p>Un fait précis et vérifiable.</p>
          </div>
          <div>
            <h3>À relire le</h3>
            <p>Une date pour te relire, dans un mois par exemple.</p>
          </div>
          <div className={styles.actions}>
            <Button onClick={() => navigate("/journal/new")}>
              Utiliser ce modèle
            </Button>
          </div>
        </div>
        <p className={styles.disclaimer}>
          Outil éducatif. Ne constitue pas un conseil en investissement.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Journal</h1>
          <p className={styles.subtitle}>
            Tes décisions et ce que tu en as appris. Le relire est ce qui fait
            progresser.
          </p>
        </div>
        <Button onClick={() => navigate("/journal/new")}>
          Nouvelle entrée
        </Button>
      </header>

      <div className={styles.filters} role="toolbar" aria-label="Filtres">
        <label
          className={styles.chip}
          style={{ display: "inline-flex", gap: 8 }}
        >
          <select
            value={tickerFilter}
            onChange={(event) => setTickerFilter(event.target.value)}
            style={{
              border: 0,
              background: "transparent",
              font: "inherit",
              color: "inherit",
            }}
            aria-label="Filtrer par société"
          >
            <option value="all">Toutes les sociétés</option>
            {tickers.map((ticker) => (
              <option key={ticker} value={ticker}>
                {ticker}
              </option>
            ))}
          </select>
        </label>
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.chip} ${
              filter === item.id ? styles.chipActive : ""
            }`}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {groups.map(([month, monthEntries]) => (
        <section key={month}>
          <h2 className={styles.month}>{month}</h2>
          <div className={styles.feed}>
            {monthEntries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={styles.entry}
                onClick={() => navigate(`/journal/${entry.id}`)}
              >
                <div className={styles.entryMeta}>
                  <span>{kindLabel(entry.kind)}</span>
                  {entry.ticker ? <span>{entry.ticker}</span> : null}
                  {entry.simulated ? <SimulatedBadge /> : null}
                  <span>{formatJournalDate(entry.date)}</span>
                </div>
                <h3 className={styles.entryTitle}>{entry.title}</h3>
                <p className={styles.entryBody}>{entry.thesis}</p>
                {entry.reviewOn && !entry.reviewedAt ? (
                  <span className={styles.reviewTag}>
                    À relire le {formatJournalDate(entry.reviewOn)}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </section>
      ))}

      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement.
      </p>
    </div>
  );
}
