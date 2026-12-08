import { useNavigate } from "react-router-dom";
import { Sparkline } from "../../components/market/Sparkline";
import { Button, PriceChange, ProvenanceChip } from "../../components/ui";
import {
  formatDataSourceLabel,
  type InstrumentPricesResponse,
} from "../../lib/api/market";
import {
  freshnessLabel,
  type MarketListRow,
} from "../../lib/market/useMarketData";
import { useWatchlist } from "../../lib/watchlist";
import { formatFcfa } from "../../mocks/companies";
import styles from "./market.module.css";

type MarketPanelProps = {
  row: MarketListRow;
  prices: InstrumentPricesResponse | null;
  sourceLabel: string;
  onClose: () => void;
};

export function MarketPanel({
  row,
  prices,
  sourceLabel,
  onClose,
}: MarketPanelProps) {
  const navigate = useNavigate();
  const { isWatched, toggle } = useWatchlist();
  const watched = isWatched(row.ticker);
  const lastBar = prices?.bars[prices.bars.length - 1];
  const spark = row.spark30.length ? row.spark30 : (row.quote?.spark30 ?? []);
  const last = row.last ?? row.quote?.last ?? null;
  const changePct = row.changePct ?? row.quote?.changePct ?? null;

  return (
    <aside className={styles.panel} aria-label={`Panneau ${row.ticker}`}>
      <div className={styles.panelTop}>
        <div>
          <div className={styles.panelTicker}>{row.ticker}</div>
          <h2 className={styles.panelName}>{row.name}</h2>
          <p className={styles.panelMeta}>
            {row.country} · {row.sector}
          </p>
        </div>
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Fermer"
        >
          ×
        </button>
      </div>

      <div>
        <div style={{ fontSize: 20, fontWeight: 600 }}>
          {last === null ? "—" : `${formatFcfa(last)} FCFA`}
        </div>
        {changePct === null ? null : <PriceChange value={changePct} />}
        <p className={styles.panelMeta}>
          Cours de clôture ·{" "}
          {lastBar
            ? formatDataSourceLabel(
                lastBar.source.code,
                lastBar.source.category,
              )
            : sourceLabel}{" "}
          · {lastBar?.sessionDate ?? "fin de séance"} · pas de temps réel
        </p>
        {lastBar ? (
          <ProvenanceChip
            source={formatDataSourceLabel(
              lastBar.source.code,
              lastBar.source.category,
            )}
            asOf={`${lastBar.sessionDate} · import ${lastBar.importDate.slice(0, 10)} · ${freshnessLabel(lastBar.freshness)}`}
          />
        ) : (
          <ProvenanceChip source={sourceLabel} asOf="Fin de séance" />
        )}
      </div>

      <div>
        {spark.length > 1 ? (
          <div style={{ marginTop: 12 }}>
            <Sparkline
              values={spark}
              width={300}
              height={80}
              positive={(changePct ?? 0) >= 0}
            />
          </div>
        ) : (
          <p className={styles.panelMeta}>
            Sélectionne un instrument importé pour charger l&apos;historique des
            clôtures.
          </p>
        )}
        <p className={styles.panelMeta}>Fin de séance uniquement</p>
      </div>

      {row.quote ? (
        <div className={styles.stats}>
          <div>
            <div className={styles.statLabel}>Plus haut 1 an</div>
            <div className={styles.statValue}>
              {formatFcfa(row.quote.yearHigh)}
            </div>
          </div>
          <div>
            <div className={styles.statLabel}>Plus bas 1 an</div>
            <div className={styles.statValue}>
              {formatFcfa(row.quote.yearLow)}
            </div>
          </div>
        </div>
      ) : null}

      <div className={styles.panelActions}>
        <Button variant="secondary" onClick={() => toggle(row.ticker)}>
          {watched ? "Retirer de ma liste" : "Ajouter à ma liste"}
        </Button>
        <Button onClick={() => navigate(`/companies/${row.ticker}`)}>
          Voir la fiche
        </Button>
      </div>
    </aside>
  );
}
