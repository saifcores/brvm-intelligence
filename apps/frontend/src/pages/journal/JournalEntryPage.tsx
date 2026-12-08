import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  Button,
  PriceChange,
  SimulatedBadge,
  TextField,
} from "../../components/ui";
import {
  formatJournalDate,
  kindLabel,
  useJournal,
} from "../../lib/journal/JournalContext";
import type { JournalDraft, JournalEntryKind } from "../../lib/journal/types";
import { getCompany, formatFcfa } from "../../mocks/companies";
import styles from "./journal.module.css";

const KIND_OPTIONS: Array<{ id: JournalEntryKind; label: string }> = [
  { id: "buy", label: "Achat simulé" },
  { id: "sell", label: "Vente simulée" },
  { id: "analysis", label: "Analyse" },
  { id: "lesson", label: "Leçon apprise" },
];

export function JournalEntryPage() {
  const { entryId = "" } = useParams();
  const [params] = useSearchParams();
  const isNew = entryId === "new";
  const navigate = useNavigate();
  const { getEntry, createEntry, updateEntry, saveReview } = useJournal();
  const existing = isNew ? undefined : getEntry(entryId);

  const initialDraft: JournalDraft = {
    kind:
      (params.get("kind") as JournalEntryKind) || existing?.kind || "analysis",
    title: existing?.title ?? "",
    ticker: existing?.ticker ?? params.get("ticker") ?? "",
    thesis: existing?.thesis ?? "",
    risks: existing?.risks ?? "",
    invalidate: existing?.invalidate ?? "",
    reviewOn: existing?.reviewOn ?? "",
    linkedTradeLabel: existing?.linkedTradeLabel ?? "",
    simulated: existing?.simulated ?? params.get("simulated") === "1",
    priceAtNote: existing?.priceAtNote ? String(existing.priceAtNote) : "",
  };

  const [draft, setDraft] = useState(initialDraft);
  const [reviewNotes, setReviewNotes] = useState(existing?.reviewNotes ?? "");
  const [nextReviewOn, setNextReviewOn] = useState("");
  const [mode, setMode] = useState<"edit" | "review">(
    existing?.reviewOn &&
      !existing.reviewedAt &&
      params.get("mode") === "review"
      ? "review"
      : existing?.reviewOn && params.get("mode") !== "edit"
        ? existing.reviewedAt
          ? "review"
          : "edit"
        : "edit",
  );

  const company = draft.ticker ? getCompany(draft.ticker) : undefined;
  const priceNow = company?.last;
  const priceThen = draft.priceAtNote
    ? Number(draft.priceAtNote.replace(",", "."))
    : existing?.priceAtNote;
  const changePct =
    priceNow && priceThen ? ((priceNow - priceThen) / priceThen) * 100 : null;

  const savedLabel = !existing
    ? "Brouillon local"
    : `Enregistré automatiquement à ${new Date(
        existing.updatedAt,
      ).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })}`;

  if (!isNew && !existing) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Entrée introuvable</h1>
        <Button variant="secondary" onClick={() => navigate("/journal")}>
          Retour au journal
        </Button>
      </div>
    );
  }

  function patch<K extends keyof JournalDraft>(key: K, value: JournalDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function finish() {
    if (isNew) {
      createEntry(draft);
      navigate("/journal");
      return;
    }
    updateEntry(existing!.id, {
      kind: draft.kind,
      title: draft.title.trim() || "Sans titre",
      ticker: draft.ticker.trim().toUpperCase() || undefined,
      thesis: draft.thesis.trim(),
      risks: draft.risks.trim(),
      invalidate: draft.invalidate.trim(),
      reviewOn: draft.reviewOn || undefined,
      linkedTradeLabel: draft.linkedTradeLabel.trim() || undefined,
      simulated: draft.simulated,
      priceAtNote: draft.priceAtNote
        ? Number(draft.priceAtNote.replace(",", "."))
        : undefined,
    });
    navigate("/journal");
  }

  function submitReview() {
    if (!existing) {
      return;
    }
    saveReview(existing.id, reviewNotes, nextReviewOn || undefined);
    navigate("/journal");
  }

  if (mode === "review" && existing) {
    return (
      <div className={styles.page}>
        <p className={styles.entryMeta}>
          <Link to="/journal">Journal</Link>
          <span>·</span>
          <span>
            Entrée écrite le {formatJournalDate(existing.date)}
            {existing.reviewOn
              ? ` · revue prévue le ${formatJournalDate(existing.reviewOn)}`
              : ""}
          </span>
        </p>

        <header className={styles.header}>
          <div>
            <div className={styles.entryMeta}>
              {existing.ticker ? <span>{existing.ticker}</span> : null}
              {existing.simulated ? <SimulatedBadge /> : null}
              <span>
                {kindLabel(existing.kind)}
                {existing.linkedTradeLabel
                  ? ` · ${existing.linkedTradeLabel}`
                  : ""}
              </span>
            </div>
            <h1 className={styles.title}>{existing.title}</h1>
          </div>
          <Button variant="ghost" onClick={() => setMode("edit")}>
            Modifier
          </Button>
        </header>

        <div className={styles.metrics}>
          <div className={styles.metric}>
            <div className={styles.metricLabel}>Cours au moment de la note</div>
            <div className={styles.metricValue}>
              {priceThen ? `${formatFcfa(priceThen)} FCFA` : "—"}
            </div>
          </div>
          <div className={styles.metric}>
            <div className={styles.metricLabel}>Cours actuel</div>
            <div className={styles.metricValue}>
              {priceNow ? `${formatFcfa(priceNow)} FCFA` : "—"}
            </div>
          </div>
          <div className={styles.metric}>
            <div className={styles.metricLabel}>Évolution depuis la note</div>
            <div className={styles.metricValue}>
              {changePct === null ? "—" : <PriceChange value={changePct} />}
            </div>
          </div>
        </div>

        <section className={styles.form}>
          <div>
            <h2 className={styles.fieldLabel}>Ce que tu avais écrit</h2>
            <div className={styles.fieldBlock}>
              <p className={styles.fieldLabel}>Ma thèse</p>
              <p className={styles.entryBody}>{existing.thesis}</p>
            </div>
            <div className={styles.fieldBlock}>
              <p className={styles.fieldLabel}>Les risques que je vois</p>
              <p className={styles.entryBody}>{existing.risks}</p>
            </div>
            <div className={styles.fieldBlock}>
              <p className={styles.fieldLabel}>
                Ce qui me ferait changer d’avis
              </p>
              <p className={styles.entryBody}>{existing.invalidate || "—"}</p>
            </div>
          </div>

          <label className={styles.fieldBlock}>
            <span className={styles.fieldLabel}>Avec le recul</span>
            <span className={styles.fieldHint}>
              Qu’est-ce qui s’est passé comme prévu, et qu’est-ce qui t’a
              surpris ?
            </span>
            <textarea
              className={styles.textarea}
              value={reviewNotes}
              onChange={(event) => setReviewNotes(event.target.value)}
            />
          </label>

          <TextField
            label="Programmer une autre relecture"
            name="next-review"
            type="date"
            value={nextReviewOn}
            onChange={(event) => setNextReviewOn(event.target.value)}
          />

          <div className={styles.actions}>
            <Button onClick={submitReview}>Enregistrer la revue</Button>
          </div>
        </section>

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
          <p className={styles.entryMeta}>
            <Link to="/journal">Journal</Link>
            <span>·</span>
            <span>{savedLabel}</span>
          </p>
          <h1 className={styles.title}>
            {isNew ? "Nouvelle entrée" : "Modifier l’entrée"}
          </h1>
        </div>
        <div className={styles.actions}>
          {existing?.reviewOn ? (
            <Button variant="secondary" onClick={() => setMode("review")}>
              Ouvrir la revue
            </Button>
          ) : null}
          <Button onClick={finish}>Terminer</Button>
        </div>
      </header>

      <div className={styles.form}>
        <div className={styles.filters}>
          {KIND_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`${styles.chip} ${
                draft.kind === option.id ? styles.chipActive : ""
              }`}
              onClick={() => patch("kind", option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <TextField
          label="Titre"
          name="title"
          value={draft.title}
          onChange={(event) => patch("title", event.target.value)}
          placeholder="Renforcer SIBC après les résultats…"
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 12,
          }}
        >
          <TextField
            label="Ticker lié"
            name="ticker"
            value={draft.ticker}
            onChange={(event) => patch("ticker", event.target.value)}
            placeholder="SIBC"
          />
          <TextField
            label="Cours au moment de la note"
            name="price"
            value={draft.priceAtNote}
            onChange={(event) => patch("priceAtNote", event.target.value)}
            placeholder="6000"
          />
          <TextField
            label="À relire le"
            name="reviewOn"
            type="date"
            value={draft.reviewOn}
            onChange={(event) => patch("reviewOn", event.target.value)}
            hint="Tu recevras un rappel discret dans la vue d'ensemble."
          />
        </div>

        <TextField
          label="Lié à"
          name="linked"
          value={draft.linkedTradeLabel}
          onChange={(event) => patch("linkedTradeLabel", event.target.value)}
          placeholder="Achat simulé · 5 × 6 000 FCFA"
        />

        <label className={styles.fieldBlock}>
          <span className={styles.fieldLabel}>Ma thèse</span>
          <span className={styles.fieldHint}>
            Pourquoi cette décision, en quelques phrases.
          </span>
          <textarea
            className={styles.textarea}
            aria-label="Ma thèse"
            value={draft.thesis}
            onChange={(event) => patch("thesis", event.target.value)}
          />
        </label>

        <label className={styles.fieldBlock}>
          <span className={styles.fieldLabel}>Les risques que je vois</span>
          <span className={styles.fieldHint}>Ce qui pourrait mal tourner.</span>
          <textarea
            className={styles.textarea}
            aria-label="Les risques que je vois"
            value={draft.risks}
            onChange={(event) => patch("risks", event.target.value)}
          />
        </label>

        <label className={styles.fieldBlock}>
          <span className={styles.fieldLabel}>
            Ce qui me ferait changer d’avis
          </span>
          <span className={styles.fieldHint}>
            Un fait précis et vérifiable.
          </span>
          <textarea
            className={styles.textarea}
            aria-label="Ce qui me ferait changer d’avis"
            value={draft.invalidate}
            onChange={(event) => patch("invalidate", event.target.value)}
          />
        </label>
      </div>

      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement.
      </p>
    </div>
  );
}
