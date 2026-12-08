import { useNavigate } from "react-router-dom";
import {
  Button,
  DataTable,
  FreshnessBadge,
  PriceChange,
  ProvenanceChip,
  Skeleton,
  StatCard,
} from "../../components/ui";
import { useAcademy } from "../../lib/academy/AcademyContext";
import { useAuth } from "../../lib/auth/AuthContext";
import {
  indexQuotes,
  overviewFreshness,
  portfolioSummary,
  staleFreshness,
  upcomingEvents,
  watchlistRows,
  watchlistSummary,
} from "../../mocks/overview";
import styles from "./overview.module.css";

export function OverviewPage() {
  const { user, flags, markVisited } = useAuth();
  const firstName = user?.firstName ?? "investisseur";

  if (flags.overviewMode === "loading") {
    return <OverviewLoading firstName={firstName} />;
  }

  if (flags.isFirstVisit) {
    return <OverviewFirstVisit firstName={firstName} onAct={markVisited} />;
  }

  if (flags.overviewMode === "stale") {
    return <OverviewNormal firstName={firstName} stale />;
  }

  return <OverviewNormal firstName={firstName} />;
}

function OverviewLoading({ firstName }: { firstName: string }) {
  return (
    <div className={styles.grid}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.greeting}>Bonjour {firstName}</h1>
          <p className={styles.sessionLine}>
            Chargement de la séance du 4 déc. 2026…
          </p>
        </div>
      </header>
      <div className={styles.skeletons}>
        <div className={styles.indices}>
          <Skeleton height={120} />
          <Skeleton height={120} />
          <Skeleton height={120} />
        </div>
        <Skeleton height={160} />
        <Skeleton height={220} />
      </div>
    </div>
  );
}

function OverviewFirstVisit({
  firstName,
  onAct,
}: {
  firstName: string;
  onAct: () => void;
}) {
  const navigate = useNavigate();

  function go(path: string) {
    onAct();
    navigate(path);
  }

  return (
    <div className={styles.grid}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.greeting}>Bienvenue, {firstName}</h1>
          <p className={styles.sessionLine}>
            Choisis une première action — dans n&apos;importe quel ordre.
          </p>
        </div>
        <FreshnessBadge
          status={overviewFreshness.status}
          label={overviewFreshness.label}
        />
      </header>

      <section aria-labelledby="start-title">
        <h2 id="start-title" className={styles.cardTitle}>
          Par où commencer ?
        </h2>
        <div className={styles.checklist} style={{ marginTop: 16 }}>
          <article className={styles.checkCard}>
            <h3 className={styles.checkTitle}>Commencer une leçon</h3>
            <p className={styles.checkBody}>
              Les bases de la BRVM, à ton rythme, avec un quiz à la fin.
            </p>
            <Button onClick={() => go("/academy")}>
              Commencer la leçon L1
            </Button>
          </article>
          <article className={styles.checkCard}>
            <h3 className={styles.checkTitle}>Suivre une société</h3>
            <p className={styles.checkBody}>
              Parcours le catalogue et ajoute des tickers à ta liste.
            </p>
            <Button variant="secondary" onClick={() => go("/companies")}>
              Parcourir les sociétés
            </Button>
          </article>
          <article className={styles.checkCard}>
            <h3 className={styles.checkTitle}>Créer ton portefeuille simulé</h3>
            <p className={styles.checkBody}>
              Entraîne-toi à acheter et vendre sans engager d&apos;argent réel.
            </p>
            <Button variant="secondary" onClick={() => go("/portfolio")}>
              Ouvrir le portefeuille
            </Button>
          </article>
        </div>
      </section>

      <IndexStrip />
    </div>
  );
}

function OverviewNormal({
  firstName,
  stale = false,
}: {
  firstName: string;
  stale?: boolean;
}) {
  const navigate = useNavigate();
  const freshness = stale ? staleFreshness : overviewFreshness;

  return (
    <div className={styles.grid}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.greeting}>Bonjour {firstName}</h1>
          <p className={styles.sessionLine}>
            Séance du {freshness.asOf} · source {freshness.source}
          </p>
        </div>
        <FreshnessBadge status={freshness.status} label={freshness.label} />
      </header>

      {stale ? (
        <div className={styles.banner} role="status">
          <p className={styles.bannerText}>
            Les cours affichés datent de {staleFreshness.daysLate} jours.
            Vérifie l&apos;état des données avant de décider.
          </p>
          <Button variant="secondary" onClick={() => navigate("/data")}>
            Voir l&apos;état des données
          </Button>
        </div>
      ) : null}

      <IndexStrip stale={stale} />

      <div className={styles.twoCol}>
        <article className={styles.card}>
          <h2 className={styles.cardTitle}>Sociétés suivies</h2>
          <p className={styles.cardMeta}>
            {watchlistSummary.count} titres · {watchlistSummary.up} en hausse ·{" "}
            {watchlistSummary.down} en baisse · {watchlistSummary.flat} stable
          </p>
          <div className={styles.chips}>
            {watchlistSummary.tickers.map((ticker) => (
              <span key={ticker} className={styles.chip}>
                {ticker}
              </span>
            ))}
          </div>
          <div>
            <Button variant="secondary" onClick={() => navigate("/companies")}>
              Ma liste
            </Button>
          </div>
        </article>

        <article className={styles.card}>
          <h2 className={styles.cardTitle}>Mon portefeuille · Simulé</h2>
          <div>
            <div style={{ fontSize: 20, fontWeight: 600 }}>
              {portfolioSummary.value}
            </div>
            <PriceChange value={portfolioSummary.change} />
            <p className={styles.cardMeta}>{portfolioSummary.since}</p>
          </div>
          <div className={styles.metrics}>
            <div>
              <div className={styles.metricLabel}>Réalisé</div>
              <div className={styles.metricValue}>
                {portfolioSummary.realized}
              </div>
            </div>
            <div>
              <div className={styles.metricLabel}>Latent</div>
              <div className={styles.metricValue}>
                {portfolioSummary.latent}
              </div>
            </div>
            <div>
              <div className={styles.metricLabel}>Dividendes</div>
              <div className={styles.metricValue}>
                {portfolioSummary.dividends}
              </div>
            </div>
          </div>
          <p className={styles.cardMeta}>
            Frais cumulés : {portfolioSummary.fees}
          </p>
          <div>
            <Button onClick={() => navigate("/portfolio")}>
              Ouvrir le portefeuille
            </Button>
          </div>
        </article>
      </div>

      <LessonResumeCard />

      <section className={styles.card}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <h2 className={styles.cardTitle}>Ma liste de suivi</h2>
          <Button variant="ghost" onClick={() => navigate("/market")}>
            Voir la cote
          </Button>
        </div>
        <DataTable
          caption="Liste de suivi"
          getRowKey={(row) => row.ticker}
          columns={[
            {
              key: "ticker",
              header: "Symbole",
              mono: true,
              render: (row) => row.ticker,
            },
            {
              key: "name",
              header: "Société",
              render: (row) => row.name,
            },
            {
              key: "last",
              header: "Dernier cours",
              align: "right",
              render: (row) => row.last,
            },
            {
              key: "change",
              header: "Variation",
              align: "right",
              render: (row) => <PriceChange value={row.change} />,
            },
          ]}
          rows={watchlistRows}
        />
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Prochains événements</h2>
        <ul className={styles.events}>
          {upcomingEvents.map((event) => (
            <li key={event.id} className={styles.eventRow}>
              <span className={styles.eventDate}>{event.date}</span>
              <span>{event.label}</span>
              <span className={styles.eventKind}>{event.kind}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function IndexStrip({ stale = false }: { stale?: boolean }) {
  const freshness = stale ? staleFreshness : overviewFreshness;
  return (
    <section className={styles.indices} aria-label="Indices de la séance">
      {indexQuotes.map((index) => (
        <StatCard
          key={index.id}
          label={
            stale
              ? `${index.name} · Ancienne · ${staleFreshness.daysLate} j`
              : index.name
          }
          value={index.value}
          change={index.change}
          footer={
            <ProvenanceChip
              source={freshness.source}
              asOf={`${freshness.asOf} · Officielle`}
            />
          }
        />
      ))}
    </section>
  );
}

function LessonResumeCard() {
  const navigate = useNavigate();
  const { resume } = useAcademy();

  if (!resume) {
    return (
      <article className={styles.card}>
        <h2 className={styles.cardTitle}>Académie</h2>
        <p className={styles.cardMeta}>
          Six niveaux pour comprendre la BRVM à ton rythme.
        </p>
        <div>
          <Button variant="secondary" onClick={() => navigate("/academy")}>
            Ouvrir l&apos;académie
          </Button>
        </div>
      </article>
    );
  }

  return (
    <article className={styles.card}>
      <h2 className={styles.cardTitle}>Reprendre ma leçon</h2>
      <p className={styles.cardMeta}>{resume.label}</p>
      <h3 style={{ margin: 0, fontSize: 18 }}>{resume.lesson.title}</h3>
      <div
        className={styles.progress}
        role="progressbar"
        aria-valuenow={resume.readingProgress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={styles.progressBar}
          style={{ width: `${resume.readingProgress}%` }}
        />
      </div>
      <p className={styles.cardMeta}>
        {resume.readingProgress} % · ≈ {resume.lesson.durationMin} min · Quiz à
        la fin de la leçon
      </p>
      <div>
        <Button
          variant="secondary"
          onClick={() => navigate(`/academy/lessons/${resume.lesson.id}`)}
        >
          Reprendre la leçon
        </Button>
      </div>
    </article>
  );
}
