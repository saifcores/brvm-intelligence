import { useNavigate } from "react-router-dom";
import { Button, DataTable, type DataTableColumn } from "../../components/ui";
import { useData } from "../../lib/data/DataContext";
import {
  calendarDays,
  dataMeta,
  dataSources,
  missingSession,
  pendingValidation,
  type DataSource,
  type ImportJournalEntry,
} from "../../mocks/data";
import styles from "./data.module.css";

const importColumns: DataTableColumn<ImportJournalEntry>[] = [
  {
    key: "importedAt",
    header: "Date",
    render: (row) => row.importedAtLabel,
  },
  {
    key: "file",
    header: "Fichier",
    mono: true,
    render: (row) => row.fileName,
  },
  {
    key: "session",
    header: "Séance",
    render: (row) => row.sessionLabel,
  },
  {
    key: "lines",
    header: "Lignes",
    align: "right",
    render: (row) => row.linesLabel,
  },
  {
    key: "result",
    header: "Résultat",
    render: (row) => (
      <span
        className={
          row.result === "complete"
            ? styles.resultComplete
            : row.result === "partial"
              ? styles.resultPartial
              : styles.resultPending
        }
      >
        {row.resultLabel}
      </span>
    ),
  },
  {
    key: "by",
    header: "Par",
    render: (row) => row.by,
  },
];

const sourceColumns: DataTableColumn<DataSource>[] = [
  {
    key: "name",
    header: "Source",
    render: (row) => row.name,
  },
  {
    key: "formats",
    header: "Format",
    render: (row) => row.formats,
  },
  {
    key: "nature",
    header: "Nature",
    render: (row) => row.nature,
  },
  {
    key: "frequency",
    header: "Fréquence",
    render: (row) => row.frequency,
  },
  {
    key: "updated",
    header: "Dernière mise à jour",
    render: (row) => row.lastUpdateLabel,
  },
];

function dayClass(status: (typeof calendarDays)[number]["status"]): string {
  switch (status) {
    case "validated":
      return `${styles.day} ${styles.dayValidated}`;
    case "pending":
      return `${styles.day} ${styles.dayPending}`;
    case "missing":
      return `${styles.day} ${styles.dayMissing}`;
    case "closed":
      return `${styles.day} ${styles.dayClosed}`;
    default:
      return `${styles.day} ${styles.dayEmpty}`;
  }
}

export function DataPage() {
  const navigate = useNavigate();
  const { imports, sourceMode, isLoading, error } = useData();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Données</h1>
          <p className={styles.subtitle}>
            D&apos;où viennent les chiffres, et dans quel état ils sont.
          </p>
          <p className={styles.role}>{dataMeta.roleLabel}</p>
        </div>
        <Button onClick={() => navigate("/data/import")}>
          Importer un fichier
        </Button>
      </header>

      {sourceMode === "demo" ? (
        <div className={styles.banner} role="status">
          <p className={styles.bannerTitle}>
            Données de démonstration (fictives)
          </p>
          <p className={styles.bannerBody}>
            {error ??
              "L'API marché est indisponible. Le journal ci-dessous n'est pas une source officielle."}
          </p>
        </div>
      ) : null}

      {isLoading ? (
        <p className={styles.hint} role="status">
          Chargement du journal d&apos;imports…
        </p>
      ) : null}

      <section className={styles.cards} aria-label="État des données">
        <article className={styles.card}>
          <div className={styles.cardLabel}>Dernière séance importée</div>
          <div className={styles.cardValue}>{dataMeta.lastSession.label}</div>
          <span className={`${styles.badge} ${styles.badgeOk}`}>
            {dataMeta.lastSession.statusLabel}
          </span>
          <p className={styles.cardHint}>{dataMeta.lastSession.sourceLabel}</p>
        </article>

        <article className={styles.card}>
          <div className={styles.cardLabel}>{pendingValidation.title}</div>
          <div className={styles.cardValue}>1 séance · 1 ligne</div>
          <span className={`${styles.badge} ${styles.badgeWarn}`}>
            {pendingValidation.statusLabel}
          </span>
          <p className={styles.cardHint}>{pendingValidation.detail}</p>
          <div className={styles.cardActions}>
            <Button
              variant="secondary"
              onClick={() => navigate("/data/import")}
            >
              Examiner
            </Button>
          </div>
        </article>

        <article className={styles.card}>
          <div className={styles.cardLabel}>Séance manquante</div>
          <div className={styles.cardValue}>{missingSession.label}</div>
          <span className={`${styles.badge} ${styles.badgeDanger}`}>
            Manquante
          </span>
          <p className={styles.cardHint}>{missingSession.hint}</p>
          <div className={styles.cardActions}>
            <Button
              variant="secondary"
              onClick={() => navigate("/data/import")}
            >
              Importer ce bulletin
            </Button>
          </div>
        </article>
      </section>

      <section className={styles.section} aria-label="Calendrier des imports">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>30 derniers jours</h2>
          <p className={styles.hint}>{dataMeta.calendarRangeLabel}</p>
        </div>
        <div className={styles.calendar} role="list">
          {calendarDays.map((day, index) => (
            <div
              key={day.iso ?? `pad-${index}`}
              className={dayClass(day.status)}
              role="listitem"
              aria-label={
                day.iso ? `${day.iso} · ${day.status}` : "Jour hors période"
              }
            >
              {day.day ?? ""}
            </div>
          ))}
        </div>
        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchValidated}`} />
            Importé et validé
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchPending}`} />
            Importé, en attente
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchMissing}`} />
            Manquant
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchClosed}`} />
            Non ouvré
          </span>
        </div>
      </section>

      <p className={styles.hint}>
        Un import s&apos;ajoute à l&apos;historique, il n&apos;écrase rien.
      </p>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Journal des imports</h2>
        <DataTable
          columns={importColumns}
          rows={imports}
          getRowKey={(row) => row.id}
          caption="Journal des imports de séance"
        />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Registre des sources</h2>
        <DataTable
          columns={sourceColumns}
          rows={dataSources}
          getRowKey={(row) => row.id}
          caption="Registre des sources de données"
        />
      </section>

      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement.
      </p>
    </div>
  );
}
