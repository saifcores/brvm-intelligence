import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui";
import { useAuth } from "../lib/auth/AuthContext";
import type { SessionFlags } from "../lib/auth/storage";
import styles from "./page.module.css";

const modes: { id: SessionFlags["overviewMode"]; label: string }[] = [
  { id: "normal", label: "Vue d'ensemble — normale" },
  { id: "loading", label: "Vue d'ensemble — chargement" },
  { id: "stale", label: "Vue d'ensemble — données anciennes" },
];

export function SettingsPage() {
  const {
    user,
    onboarding,
    flags,
    setOverviewMode,
    markVisited,
    resetFirstVisit,
    signOut,
  } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Paramètres</h1>
        <p className={styles.pageSubtitle}>
          Session mockée en localStorage — utile pour tester les variantes de
          la vue d&apos;ensemble.
        </p>
      </header>

      <section className={styles.navSection} aria-label="Compte">
        <p>
          <strong>{user?.firstName}</strong> · {user?.email}
        </p>
        <p>
          Niveau : {onboarding.level ?? "—"} · Capital simulé :{" "}
          {onboarding.virtualCapital
            ? `${onboarding.virtualCapital.toLocaleString("fr-FR")} FCFA`
            : "—"}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            signOut();
            navigate("/connexion");
          }}
        >
          Se déconnecter
        </Button>
      </section>

      <section
        className={styles.navSection}
        aria-label="Démo vue d'ensemble"
      >
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>
          Variantes de la vue d&apos;ensemble
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {modes.map((mode) => (
            <Button
              key={mode.id}
              variant={flags.overviewMode === mode.id ? "primary" : "secondary"}
              onClick={() => {
                if (mode.id !== "loading") {
                  markVisited();
                }
                setOverviewMode(mode.id);
                navigate("/");
              }}
            >
              {mode.label}
            </Button>
          ))}
          <Button
            variant="ghost"
            onClick={() => {
              resetFirstVisit();
              navigate("/");
            }}
          >
            Premier passage vue d&apos;ensemble
          </Button>
        </div>
      </section>
    </>
  );
}
