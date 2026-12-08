import { useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Button,
  EmptyState,
  PriceChange,
  SimulatedBadge,
} from "../../components/ui";
import { usePortfolio } from "../../lib/portfolio/PortfolioContext";
import { formatFcfa } from "../../mocks/companies";
import styles from "./portfolio.module.css";
import { TradePanel, type TradeMode } from "./TradePanel";

function money(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatFcfa(Math.abs(value))} FCFA`;
}

export function PortfolioPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { state, snapshot, reset, setValuationMode } = usePortfolio();
  const [panel, setPanel] = useState<{
    mode: TradeMode;
    ticker: string;
  } | null>(null);
  const buyParam = params.get("buy");
  const activePanel =
    panel ??
    (buyParam
      ? { mode: "buy" as const, ticker: buyParam.toUpperCase() }
      : null);

  const isEmpty = snapshot.positions.length === 0 && state.trades.length === 0;

  function clearBuyParam() {
    if (params.get("buy")) {
      setParams({}, { replace: true });
    }
  }

  function openBuy(ticker = "SNTS") {
    clearBuyParam();
    setPanel({ mode: "buy", ticker });
  }

  function openSell(ticker: string) {
    clearBuyParam();
    setPanel({ mode: "sell", ticker });
  }

  function closePanel() {
    clearBuyParam();
    setPanel(null);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <h1 className={styles.title}>Portefeuille</h1>
            <SimulatedBadge />
          </div>
          <p className={styles.subtitle}>
            Ton entraînement avec {formatFcfa(state.initialCapital)} FCFA
            fictifs, valorisé à la séance du{" "}
            {state.valuationMode === "stale" ? "1er déc. 2026" : "4 déc. 2026"}.
          </p>
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => navigate("/journal")}>
            Noter ma décision
          </Button>
          <Button onClick={() => openBuy()}>Simuler un achat</Button>
        </div>
      </header>

      {state.valuationMode === "stale" ? (
        <div className={styles.banner} role="status">
          <p className={styles.bannerText}>
            Valorisation au cours du 1er déc. 2026. Aucune séance plus récente
            n&apos;est disponible : la valeur et le rendement latent peuvent
            être éloignés du marché actuel.
          </p>
          <Button
            variant="secondary"
            onClick={() => setValuationMode("current")}
          >
            Revenir à la séance du 4 déc.
          </Button>
        </div>
      ) : null}

      {snapshot.isConcentrated && snapshot.concentratedName ? (
        <div className={styles.banner} role="status">
          <p className={styles.bannerText}>
            Ton portefeuille est concentré. {snapshot.concentratedName}{" "}
            représente {snapshot.concentratedWeight.toFixed(1)} % de la valeur
            totale — un choc sur ce titre pèserait fort.
          </p>
          <Button variant="ghost" onClick={() => navigate("/academy")}>
            Comprendre le risque de concentration
          </Button>
        </div>
      ) : null}

      <section className={styles.kpis} aria-label="Indicateurs">
        <Kpi
          label="Valeur totale"
          value={`${formatFcfa(snapshot.totalValue)} FCFA`}
          hint={<PriceChange value={snapshot.performancePct} />}
        />
        <Kpi
          label="Liquidités"
          value={`${formatFcfa(snapshot.cash)} FCFA`}
          hint="Disponibles pour simuler"
        />
        <Kpi
          label="Capital initial"
          value={`${formatFcfa(snapshot.initialCapital)} FCFA`}
          hint="Fixé à l'inscription"
        />
        <Kpi
          label="Performance"
          value={money(snapshot.performance)}
          hint="Frais payés inclus"
        />
        <Kpi
          label="Rendement réalisé"
          value={money(snapshot.realized)}
          hint="Lots clôturés"
        />
        <Kpi
          label="Rendement latent"
          value={money(snapshot.latent)}
          hint="Sur papier"
        />
        <Kpi
          label="Dividendes encaissés"
          value={money(snapshot.dividends)}
          hint={`Frais cumulés : ${formatFcfa(snapshot.feesPaid)} FCFA`}
        />
      </section>

      <div
        className={[styles.layout, activePanel ? styles.layoutWithPanel : ""]
          .filter(Boolean)
          .join(" ")}
      >
        <div style={{ display: "grid", gap: 16 }}>
          {isEmpty ? (
            <EmptyState
              title="Ton portefeuille simulé est prêt"
              description={`Tu disposes de ${formatFcfa(snapshot.cash)} FCFA fictifs. Simule un premier achat, puis note pourquoi tu l'as fait.`}
              action={
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <Button onClick={() => openBuy()}>
                    Simuler un premier achat
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => navigate("/academy")}
                  >
                    Lire d&apos;abord une leçon
                  </Button>
                </div>
              }
            />
          ) : (
            <>
              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Positions</h2>
                {snapshot.positions.length === 0 ? (
                  <p className={styles.kpiHint}>
                    Aucune position ouverte — liquidités uniquement.
                  </p>
                ) : (
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Position</th>
                          <th className={styles.right}>Quantité</th>
                          <th className={styles.right}>PMP</th>
                          <th className={styles.right}>Cours</th>
                          <th className={styles.right}>Valeur</th>
                          <th className={styles.right}>+/- value</th>
                          <th className={styles.right}>Poids</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {snapshot.positions.map((position) => (
                          <tr key={position.ticker}>
                            <td>
                              <span className={styles.mono}>
                                {position.ticker}
                              </span>{" "}
                              {position.name}
                              {position.isStale ? (
                                <span className={styles.chip}>
                                  Ancien · {position.staleDays} j
                                </span>
                              ) : null}
                            </td>
                            <td className={styles.right}>
                              {position.quantity}
                            </td>
                            <td className={styles.right}>
                              {position.avgCost.toLocaleString("fr-FR", {
                                maximumFractionDigits: 2,
                              })}
                            </td>
                            <td className={styles.right}>
                              {formatFcfa(position.lastPrice)}
                            </td>
                            <td className={styles.right}>
                              {formatFcfa(position.marketValue)}
                            </td>
                            <td className={styles.right}>
                              <PriceChange value={position.latentPct} />
                            </td>
                            <td className={styles.right}>
                              {position.weight.toFixed(1)} %
                            </td>
                            <td>
                              <div className={styles.rowActions}>
                                <button
                                  type="button"
                                  className={styles.linkButton}
                                  onClick={() => openBuy(position.ticker)}
                                >
                                  Acheter
                                </button>
                                <button
                                  type="button"
                                  className={styles.linkButton}
                                  onClick={() => openSell(position.ticker)}
                                >
                                  Vendre
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <p className={styles.footer}>
                  Valorisation au cours de clôture · BOC BRVM
                </p>
              </section>

              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Allocation</h2>
                <div className={styles.bars}>
                  {snapshot.positions.map((position) => (
                    <div key={position.ticker} className={styles.barRow}>
                      <span className={styles.mono}>{position.ticker}</span>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.barFill}
                          style={{
                            width: `${Math.min(position.weight, 100)}%`,
                          }}
                        />
                      </div>
                      <span>{position.weight.toFixed(1)} %</span>
                    </div>
                  ))}
                  <div className={styles.barRow}>
                    <span>Liquidités</span>
                    <div className={styles.barTrack}>
                      <div
                        className={styles.barFill}
                        style={{
                          width: `${Math.min(
                            snapshot.totalValue === 0
                              ? 0
                              : (snapshot.cash / snapshot.totalValue) * 100,
                            100,
                          )}%`,
                          background: "var(--color-gold)",
                        }}
                      />
                    </div>
                    <span>
                      {snapshot.totalValue === 0
                        ? "0.0"
                        : ((snapshot.cash / snapshot.totalValue) * 100).toFixed(
                            1,
                          )}{" "}
                      %
                    </span>
                  </div>
                </div>
              </section>

              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Historique des simulations</h2>
                {state.trades.length === 0 ? (
                  <p className={styles.kpiHint}>
                    Aucun mouvement pour l’instant.
                  </p>
                ) : (
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Type</th>
                          <th>Titre</th>
                          <th className={styles.right}>Qté</th>
                          <th className={styles.right}>Prix</th>
                          <th className={styles.right}>Frais</th>
                          <th className={styles.right}>Liquidités</th>
                        </tr>
                      </thead>
                      <tbody>
                        {state.trades.map((trade) => (
                          <tr key={trade.id}>
                            <td>
                              {new Date(trade.date).toLocaleDateString("fr-FR")}
                            </td>
                            <td>
                              {trade.type === "buy"
                                ? "Achat"
                                : trade.type === "sell"
                                  ? "Vente"
                                  : "Dividende"}
                            </td>
                            <td>
                              <span className={styles.mono}>
                                {trade.ticker}
                              </span>
                            </td>
                            <td className={styles.right}>{trade.quantity}</td>
                            <td className={styles.right}>
                              {formatFcfa(trade.price)}
                            </td>
                            <td className={styles.right}>
                              {formatFcfa(trade.fees)}
                            </td>
                            <td className={styles.right}>
                              {money(trade.cashDelta)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          <div className={styles.actions}>
            <Button
              variant="ghost"
              onClick={() =>
                setValuationMode(
                  state.valuationMode === "stale" ? "current" : "stale",
                )
              }
            >
              {state.valuationMode === "stale"
                ? "Valorisation à jour"
                : "Simuler cours anciens"}
            </Button>
            <Button variant="ghost" onClick={reset}>
              Réinitialiser le portefeuille
            </Button>
          </div>
        </div>

        {activePanel ? (
          <TradePanel
            mode={activePanel.mode}
            ticker={activePanel.ticker}
            onClose={closePanel}
            onSwitchTicker={
              activePanel.mode === "buy"
                ? (ticker) => {
                    clearBuyParam();
                    setPanel({ mode: "buy", ticker });
                  }
                : undefined
            }
          />
        ) : null}
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: ReactNode;
}) {
  return (
    <article className={styles.kpi}>
      <div className={styles.kpiLabel}>{label}</div>
      <div className={styles.kpiValue}>{value}</div>
      {hint ? <div className={styles.kpiHint}>{hint}</div> : null}
    </article>
  );
}
