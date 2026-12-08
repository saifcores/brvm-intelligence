import { useOutletContext } from "react-router-dom";
import { DataTable, EmptyState } from "../../../components/ui";
import { getProfile } from "../../../mocks/companies";
import styles from "../companies.module.css";

type Ctx = { ticker: string };

export function DividendesTab() {
  const { ticker } = useOutletContext<Ctx>();
  const profile = getProfile(ticker);

  if (profile.dividends.length === 0) {
    return (
      <EmptyState
        title="Historique de dividendes indisponible"
        description="Aucune distribution n’est encore référencée pour cette société dans la démo."
      />
    );
  }

  const latest = profile.dividends[0];

  return (
    <div className={styles.section}>
      {profile.noDividend2025 ? (
        <div className={styles.banner} role="status">
          <h2 className={styles.bannerTitle}>
            Pas de dividende au titre de 2025
          </h2>
          <p className={styles.bannerBody}>
            La société n&apos;a pas proposé de distribution. Cela peut arriver
            après un exercice difficile ou pour conserver de la trésorerie — ce
            n&apos;est pas, à lui seul, un signal d&apos;achat ou de vente.
          </p>
        </div>
      ) : null}

      <section className={styles.chartBox}>
        <h2 className={styles.sectionTitle}>Dernier dividende</h2>
        <p className={styles.cardMeta}>
          DPA {latest.dps} FCFA · détachement {latest.exDate} · paiement{" "}
          {latest.payDate}
        </p>
        <p className={styles.bannerBody} style={{ marginTop: 8 }}>
          Un dividende n&apos;est jamais garanti. Il est proposé puis voté en
          assemblée générale.
        </p>
      </section>

      <DataTable
        caption="Historique des dividendes"
        getRowKey={(row) => String(row.year)}
        columns={[
          {
            key: "year",
            header: "Exercice",
            render: (row) => row.year,
          },
          {
            key: "dps",
            header: "DPA",
            align: "right",
            render: (row) => row.dps,
          },
          {
            key: "exDate",
            header: "Détachement",
            render: (row) => row.exDate,
          },
          {
            key: "payDate",
            header: "Paiement",
            render: (row) => row.payDate,
          },
          {
            key: "refPrice",
            header: "Cours réf.",
            align: "right",
            render: (row) => row.refPrice,
          },
          {
            key: "yieldPct",
            header: "Rendement",
            align: "right",
            render: (row) => row.yieldPct ?? "—",
          },
        ]}
        rows={profile.dividends}
      />
    </div>
  );
}
