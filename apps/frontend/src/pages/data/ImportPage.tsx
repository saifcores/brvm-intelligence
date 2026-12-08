import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  DataTable,
  ErrorState,
  type DataTableColumn,
} from "../../components/ui";
import { ApiError } from "../../lib/api/client";
import {
  dataCategoryLabel,
  type ImportBatchResponse,
} from "../../lib/api/market";
import { useData } from "../../lib/data/DataContext";
import styles from "./data.module.css";

type IssueRow = {
  id: string;
  rowNumber: number;
  reason: string;
};

const issueColumns: DataTableColumn<IssueRow>[] = [
  {
    key: "rowNumber",
    header: "Ligne",
    mono: true,
    render: (row) => String(row.rowNumber),
  },
  {
    key: "reason",
    header: "Problème",
    render: (row) => row.reason,
  },
];

export function ImportPage() {
  const navigate = useNavigate();
  const { uploadImport, sourceMode } = useData();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportBatchResponse | null>(null);

  async function onSubmit() {
    if (!file) {
      return;
    }
    setIsUploading(true);
    setError(null);
    try {
      const batch = await uploadImport(file);
      setResult(batch);
      if (batch.status === "applied" && !batch.alreadyProcessed) {
        navigate("/data");
      }
    } catch (cause) {
      const message =
        cause instanceof ApiError
          ? cause.message
          : "L'import a échoué. Réessaie avec un CSV valide.";
      setError(message);
    } finally {
      setIsUploading(false);
    }
  }

  function reset() {
    setFile(null);
    setError(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  if (result && (result.status === "partial" || result.status === "failed")) {
    const issueRows: IssueRow[] = result.issues.map((issue) => ({
      id: `${issue.rowNumber}-${issue.reason}`,
      rowNumber: issue.rowNumber,
      reason: issue.reason,
    }));

    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Importer une séance</h1>
            <p className={styles.subtitle}>
              Résultat de l&apos;import CSV côté serveur.
            </p>
          </div>
        </header>

        <div className={styles.banner} role="status">
          <p className={styles.bannerTitle}>
            {result.status === "partial"
              ? `Import partiel : ${result.acceptedCount} lignes acceptées, ${result.rejectedCount} rejetées`
              : `Import échoué : aucune ligne acceptée (${result.rejectedCount} rejet)`}
          </p>
          <p className={styles.bannerBody}>
            Fichier {result.fileName}
            {result.alreadyProcessed
              ? " (déjà traité, même checksum)."
              : "."}{" "}
            Source : {result.dataSource.code} (
            {dataCategoryLabel(result.dataSource.category)}).
          </p>
        </div>

        {issueRows.length > 0 ? (
          <DataTable
            columns={issueColumns}
            rows={issueRows}
            getRowKey={(row) => row.id}
            caption="Lignes rejetées"
          />
        ) : null}

        <div className={`${styles.actions} ${styles.actionsStart}`}>
          <Button onClick={() => navigate("/data")}>Retour aux données</Button>
          <Button variant="secondary" onClick={reset}>
            Nouvel import
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Importer une séance</h1>
          <p className={styles.subtitle}>
            CSV de fin de séance uniquement pour l&apos;instant — PDF hors
            périmètre.
          </p>
        </div>
      </header>

      {sourceMode === "demo" ? (
        <div className={styles.banner} role="status">
          <p className={styles.bannerTitle}>Mode démonstration</p>
          <p className={styles.bannerBody}>
            L&apos;API marché est indisponible pour le journal. L&apos;upload
            tentera quand même le serveur ; en cas d&apos;échec, le message
            d&apos;erreur s&apos;affichera ici.
          </p>
        </div>
      ) : null}

      <div className={styles.formatGrid}>
        <button
          type="button"
          className={styles.formatCard}
          disabled
          aria-disabled
        >
          <p className={styles.formatTitle}>PDF du BOC</p>
          <p className={styles.formatHint}>
            Indisponible pour l&apos;instant (CSV seulement)
          </p>
        </button>
        <button type="button" className={styles.formatCard} aria-pressed>
          <p className={styles.formatTitle}>Fichier CSV</p>
          <p className={styles.formatHint}>
            Colonnes : symbol, session_date, close, volume, currency
          </p>
        </button>
      </div>

      <div className={styles.dropzone}>
        <h2 className={styles.dropzoneTitle}>
          Dépose un CSV de fin de journée
        </h2>
        <p className={styles.hint}>
          UTF-8, 10 Mo au plus. L&apos;import est idempotent (checksum).
        </p>
        <input
          ref={fileInputRef}
          className={styles.hiddenInput}
          type="file"
          accept=".csv,text/csv"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setError(null);
            setResult(null);
          }}
        />
        <div className={styles.actionsStart}>
          <Button onClick={() => fileInputRef.current?.click()}>
            Choisir un fichier
          </Button>
          <Button variant="ghost" onClick={() => navigate("/data")}>
            Annuler
          </Button>
        </div>
        {file ? (
          <p className={styles.fileMeta}>Fichier sélectionné : {file.name}</p>
        ) : null}
      </div>

      {error ? (
        <ErrorState
          title="Import refusé"
          description={error}
          action={
            <Button variant="secondary" onClick={reset}>
              Choisir un autre fichier
            </Button>
          }
        />
      ) : null}

      <div className={styles.actions}>
        <Button variant="ghost" onClick={() => navigate("/data")}>
          Retour
        </Button>
        <Button onClick={() => void onSubmit()} disabled={!file || isUploading}>
          {isUploading ? "Import en cours…" : "Envoyer le CSV"}
        </Button>
      </div>

      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement. Les
        données importées sont de catégorie « importé », jamais présentées
        comme du temps réel.
      </p>
    </div>
  );
}
