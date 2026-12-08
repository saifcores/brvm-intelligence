import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  DataTable,
  ErrorState,
  type DataTableColumn,
} from "../../components/ui";
import { useData } from "../../lib/data/DataContext";
import {
  anomalyRows,
  dataMeta,
  parseImportFile,
  type ParsedImport,
  type PreviewRow,
} from "../../mocks/data";
import styles from "./data.module.css";

type Step = 1 | 2 | 3;
type FormatChoice = "pdf" | "csv";
type RowFilter = "all" | "anomalies";
type Phase = "wizard" | "partial";

const previewColumns: DataTableColumn<PreviewRow>[] = [
  {
    key: "symbol",
    header: "Symbole",
    mono: true,
    render: (row) => row.symbol,
  },
  {
    key: "company",
    header: "Société",
    render: (row) => row.company,
  },
  {
    key: "close",
    header: "Cours de clôture",
    align: "right",
    mono: true,
    render: (row) => row.close,
  },
  {
    key: "volume",
    header: "Volume",
    align: "right",
    mono: true,
    render: (row) => row.volume,
  },
  {
    key: "control",
    header: "Contrôle",
    render: (row) => (
      <span
        className={row.control === "ok" ? styles.controlOk : styles.controlBad}
      >
        {row.controlLabel}
      </span>
    ),
  },
];

const residualColumns: DataTableColumn<PreviewRow>[] = [
  {
    key: "symbol",
    header: "Symbole",
    mono: true,
    render: (row) => row.symbol,
  },
  {
    key: "problem",
    header: "Problème",
    render: (row) => row.controlLabel,
  },
  {
    key: "line",
    header: "Position",
    render: (row) => (row.line ? `Ligne ${row.line}` : "—"),
  },
  {
    key: "action",
    header: "Action",
    render: (row) => row.action ?? "—",
  },
];

export function ImportPage() {
  const navigate = useNavigate();
  const { recordImport } = useData();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>(1);
  const [phase, setPhase] = useState<Phase>("wizard");
  const [format, setFormat] = useState<FormatChoice>("pdf");
  const [parsed, setParsed] = useState<ParsedImport | null>(null);
  const [rowFilter, setRowFilter] = useState<RowFilter>("all");
  const [sessionDate, setSessionDate] = useState(dataMeta.expectedSessionIso);
  const [confirmedDate, setConfirmedDate] = useState(false);
  const [residual, setResidual] = useState<PreviewRow[]>([]);

  const preview = parsed?.status === "preview" ? parsed : null;
  const unreadable = parsed?.status === "unreadable" ? parsed : null;

  const visibleRows = useMemo(() => {
    if (!preview) {
      return [];
    }
    return rowFilter === "anomalies" ? anomalyRows(preview.rows) : preview.rows;
  }, [preview, rowFilter]);

  const dateMismatch =
    Boolean(preview) && sessionDate !== preview?.sessionDateRead;

  function resetFile() {
    setParsed(null);
    setConfirmedDate(false);
    setRowFilter("all");
    setStep(1);
    setPhase("wizard");
    setResidual([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function onPickFile(file: File | null) {
    if (!file) {
      return;
    }
    const next = parseImportFile(file.name);
    setParsed(next);
    setConfirmedDate(false);
    if (next.status === "preview") {
      setSessionDate(dataMeta.expectedSessionIso);
      setStep(2);
    }
  }

  function onValidate() {
    if (!preview) {
      return;
    }
    const hasAnomalies = preview.stats.anomalies > 0;
    const linesLabel = hasAnomalies
      ? `${preview.stats.valid} sur ${preview.stats.total}`
      : String(preview.stats.valid);

    recordImport({
      fileName: preview.fileName,
      sessionDate,
      sessionLabel:
        sessionDate === dataMeta.expectedSessionIso
          ? dataMeta.expectedSessionLabel
          : preview.sessionLabelRead,
      linesLabel,
      result: hasAnomalies ? "partial" : "complete",
      resultLabel: hasAnomalies ? "Partiel" : "Complet",
    });

    if (hasAnomalies) {
      setResidual(anomalyRows(preview.rows));
      setPhase("partial");
      return;
    }

    navigate("/data");
  }

  if (phase === "partial" && preview) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Importer une séance</h1>
            <p className={styles.subtitle}>
              Un import s&apos;ajoute à l&apos;historique, il n&apos;écrase
              rien.
            </p>
          </div>
        </header>

        <div className={styles.banner} role="status">
          <p className={styles.bannerTitle}>
            Import partiel : {preview.stats.valid} lignes sur{" "}
            {preview.stats.total}
          </p>
          <p className={styles.bannerBody}>
            La séance du {dataMeta.expectedSessionLabel} est ajoutée à
            l&apos;historique pour {preview.stats.valid} sociétés. Les{" "}
            {preview.stats.anomalies} lignes ci-dessous restent à traiter : les
            sociétés concernées affichent « Non validée » d&apos;ici là.
          </p>
        </div>

        <DataTable
          columns={residualColumns}
          rows={residual}
          getRowKey={(row) => row.id}
          caption="Lignes restantes après import partiel"
        />

        <div className={`${styles.actions} ${styles.actionsStart}`}>
          <Button onClick={() => navigate("/data")}>Retour aux données</Button>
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
          <h1 className={styles.title}>Importer une séance</h1>
          <p className={styles.subtitle}>
            Un import s&apos;ajoute à l&apos;historique, il n&apos;écrase rien.
          </p>
          <p className={styles.role}>{dataMeta.roleLabel}</p>
        </div>
      </header>

      <nav className={styles.steps} aria-label="Étapes d'import">
        <StepPill index={1} label="Déposer" current={step} />
        <StepPill index={2} label="Vérifier" current={step} />
        <StepPill index={3} label="Valider" current={step} />
      </nav>

      {step === 1 ? (
        <>
          <div className={styles.formatGrid}>
            <button
              type="button"
              className={styles.formatCard}
              aria-pressed={format === "pdf"}
              onClick={() => setFormat("pdf")}
            >
              <p className={styles.formatTitle}>PDF du BOC</p>
              <p className={styles.formatHint}>
                Lecture automatique des tableaux de la cote
              </p>
            </button>
            <button
              type="button"
              className={styles.formatCard}
              aria-pressed={format === "csv"}
              onClick={() => setFormat("csv")}
            >
              <p className={styles.formatTitle}>Fichier CSV</p>
              <p className={styles.formatHint}>
                Une ligne par société : symbole, cours, volume, valeur
              </p>
            </button>
          </div>

          <div className={styles.dropzone}>
            <h2 className={styles.dropzoneTitle}>
              Dépose le bulletin de la séance
            </h2>
            <p className={styles.hint}>
              PDF du bulletin officiel de la cote, ou CSV au format de la BRVM.
              10 Mo au plus.
            </p>
            <input
              ref={fileInputRef}
              className={styles.hiddenInput}
              type="file"
              accept={
                format === "pdf" ? ".pdf,application/pdf" : ".csv,text/csv"
              }
              onChange={(event) => onPickFile(event.target.files?.[0] ?? null)}
            />
            <div className={styles.actionsStart}>
              <Button onClick={() => fileInputRef.current?.click()}>
                Choisir un fichier
              </Button>
              <Button variant="ghost" onClick={() => navigate("/data")}>
                Annuler
              </Button>
            </div>
            {parsed?.status === "preview" ? (
              <p className={styles.fileMeta}>
                Fichier sélectionné : {parsed.fileName}
              </p>
            ) : null}
          </div>

          {unreadable ? (
            <ErrorState
              title="Ce fichier n'a pas pu être lu"
              description={unreadable.message}
              action={
                <div className={styles.actionsStart}>
                  <Button
                    onClick={() => {
                      resetFile();
                      fileInputRef.current?.click();
                    }}
                  >
                    Choisir un autre fichier
                  </Button>
                  <Button variant="secondary" disabled>
                    Saisir les cours à la main
                  </Button>
                </div>
              }
            />
          ) : null}

          {parsed?.status === "preview" ? (
            <div className={styles.actions}>
              <Button variant="ghost" onClick={() => navigate("/data")}>
                Annuler
              </Button>
              <Button onClick={() => setStep(2)}>Continuer</Button>
            </div>
          ) : null}
        </>
      ) : null}

      {step === 2 && preview ? (
        <>
          <section className={styles.stats} aria-label="Résumé du fichier">
            <article className={styles.stat}>
              <div className={styles.statLabel}>Lignes lues</div>
              <div className={styles.statValue}>{preview.stats.total}</div>
            </article>
            <article className={styles.stat}>
              <div className={styles.statLabel}>Valides</div>
              <div className={styles.statValue}>{preview.stats.valid}</div>
            </article>
            <article className={styles.stat}>
              <div className={styles.statLabel}>Anomalies</div>
              <div className={styles.statValue}>{preview.stats.anomalies}</div>
            </article>
            <article className={styles.stat}>
              <div className={styles.statLabel}>Date lue</div>
              <div className={styles.statValue}>{preview.sessionLabelRead}</div>
            </article>
          </section>

          <div className={styles.toggle} role="group" aria-label="Filtre">
            <button
              type="button"
              aria-pressed={rowFilter === "all"}
              onClick={() => setRowFilter("all")}
            >
              Toutes les lignes
            </button>
            <button
              type="button"
              aria-pressed={rowFilter === "anomalies"}
              onClick={() => setRowFilter("anomalies")}
            >
              Anomalies seulement ({preview.stats.anomalies})
            </button>
          </div>

          <DataTable
            columns={previewColumns}
            rows={visibleRows}
            getRowKey={(row) => row.id}
            caption="Aperçu des lignes du bulletin"
          />

          <p className={styles.fileMeta}>
            Fichier : {preview.fileName} · {Math.min(7, preview.rows.length)}{" "}
            premières lignes sur {preview.stats.total}
          </p>
          <p className={styles.hint}>Données de démonstration</p>

          {preview.stats.anomalies > 0 ? (
            <div className={styles.banner} role="status">
              <p className={styles.bannerBody}>
                Les lignes en anomalie ne seront pas importées tant
                qu&apos;elles ne sont pas corrigées. Les {preview.stats.valid}{" "}
                autres peuvent l&apos;être tout de suite.
              </p>
            </div>
          ) : null}

          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => setStep(1)}>
              Retour
            </Button>
            <Button variant="secondary" disabled>
              Corriger les anomalies
            </Button>
            <Button onClick={() => setStep(3)}>
              Continuer avec {preview.stats.valid} lignes
            </Button>
          </div>
        </>
      ) : null}

      {step === 3 && preview ? (
        <>
          <div className={styles.formGrid}>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Source</span>
              <div className={styles.fieldValue}>Registre des sources</div>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="session-date">
                Date de séance
              </label>
              <input
                id="session-date"
                type="date"
                className={styles.fieldValue}
                value={sessionDate}
                onChange={(event) => {
                  setSessionDate(event.target.value);
                  setConfirmedDate(false);
                }}
              />
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Lignes importées</span>
              <div className={styles.fieldValue}>{preview.stats.valid}</div>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Lignes ignorées</span>
              <div className={styles.fieldValue}>{preview.stats.anomalies}</div>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Nature</span>
              <div className={styles.fieldValue}>Officielle</div>
            </div>
          </div>

          {dateMismatch ? (
            <div className={styles.banner} role="alert">
              <p className={styles.bannerTitle}>
                La date lue dans le fichier diffère de la date saisie.
              </p>
              <p className={styles.bannerBody}>
                Fichier : séance du {preview.sessionLabelRead}. Saisie : séance
                du{" "}
                {sessionDate === dataMeta.expectedSessionIso
                  ? dataMeta.expectedSessionLabel
                  : sessionDate}
                . Vérifie l&apos;en-tête du bulletin avant de valider.
              </p>
            </div>
          ) : null}

          <div className={styles.checkboxRow}>
            <input
              id="confirm-date"
              type="checkbox"
              checked={confirmedDate}
              onChange={(event) => setConfirmedDate(event.target.checked)}
            />
            <label htmlFor="confirm-date">
              J&apos;ai vérifié la date de séance sur le bulletin. Les cours
              seront ajoutés à l&apos;historique sans remplacer la séance du{" "}
              {preview.sessionLabelRead}.
            </label>
          </div>

          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => setStep(2)}>
              Retour
            </Button>
            <Button onClick={onValidate} disabled={!confirmedDate}>
              Valider l’import
            </Button>
          </div>
        </>
      ) : null}

      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement.
      </p>
    </div>
  );
}

function StepPill({
  index,
  label,
  current,
}: {
  index: Step;
  label: string;
  current: Step;
}) {
  const className = [
    styles.step,
    current === index ? styles.stepActive : "",
    current > index ? styles.stepDone : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={className}>
      <span className={styles.stepIndex}>{index}</span>
      {label}
    </span>
  );
}
