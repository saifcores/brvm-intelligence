import {
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  FreshnessBadge,
  GlossaryTerm,
  PriceChange,
  ProvenanceChip,
  RatioCard,
  SimulatedBanner,
  Skeleton,
  StatCard,
  TextField,
} from "../components/ui";
import styles from "./page.module.css";

const sampleRows = [
  { ticker: "SNTS", name: "Sonatel", change: 1.2 },
  { ticker: "ORAC", name: "Orange Côte d'Ivoire", change: -0.67 },
  { ticker: "SGBC", name: "Société Générale CI", change: 0 },
];

export function DevComponentsPage() {
  return (
    <>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Composants</h1>
        <p className={styles.pageSubtitle}>
          Revue visuelle du design system « Calme patrimonial ».
        </p>
      </header>

      <section className={styles.navSection} aria-label="Boutons">
        <h2 className={styles.pageTitle} style={{ fontSize: 24 }}>
          Boutons
        </h2>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Button>Primaire</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="ghost">Ghost</Button>
          <Button disabled>Désactivé</Button>
        </div>
      </section>

      <section className={styles.navSection} aria-label="Champs">
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>
          Champs
        </h2>
        <div style={{ maxWidth: 360, display: "grid", gap: 16 }}>
          <TextField
            label="Adresse e-mail"
            name="email"
            placeholder="toi@exemple.ci"
          />
          <TextField
            label="Mot de passe"
            name="password"
            type="password"
            error="Mot de passe trop court"
          />
        </div>
      </section>

      <section className={styles.navSection} aria-label="Badges">
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>
          Badges et variations
        </h2>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <FreshnessBadge status="current" />
          <FreshnessBadge status="delayed" />
          <FreshnessBadge status="stale" />
          <FreshnessBadge status="unvalidated" />
          <PriceChange value={1.2} />
          <PriceChange value={-0.67} />
          <PriceChange value={0} />
          <ProvenanceChip source="BOC BRVM" asOf="4 déc. 2026" />
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        <StatCard
          label="BRVM Composite"
          value="214,32"
          change={0.42}
          source="BOC BRVM"
          asOf="4 déc. 2026"
        />
        <RatioCard label="PER" value="8,4×" hint="Prix / bénéfice par action" />
      </section>

      <SimulatedBanner />

      <p>
        Un{" "}
        <GlossaryTerm
          term="dividende"
          definition="Part du bénéfice versée aux actionnaires."
        >
          dividende
        </GlossaryTerm>{" "}
        n&apos;est jamais garanti.
      </p>

      <DataTable
        caption="Exemples de cotations"
        getRowKey={(row) => row.ticker}
        columns={[
          {
            key: "ticker",
            header: "Ticker",
            mono: true,
            render: (row) => row.ticker,
          },
          {
            key: "name",
            header: "Société",
            render: (row) => row.name,
          },
          {
            key: "change",
            header: "Variation",
            align: "right",
            render: (row) => <PriceChange value={row.change} />,
          },
        ]}
        rows={sampleRows}
      />

      <div style={{ display: "grid", gap: 16 }}>
        <Skeleton height={20} width="40%" />
        <Skeleton height={72} />
        <EmptyState
          title="Aucun résultat"
          description="Affine ta recherche ou réinitialise les filtres."
          action={<Button variant="secondary">Réinitialiser</Button>}
        />
        <ErrorState
          title="Import illisible"
          description="Le fichier ne correspond pas au format attendu."
          action={<Button>Réessayer</Button>}
        />
      </div>
    </>
  );
}
