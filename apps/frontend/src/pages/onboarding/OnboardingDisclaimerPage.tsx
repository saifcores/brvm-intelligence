import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui";
import { useAuth } from "../../lib/auth/AuthContext";
import styles from "./onboarding.module.css";

const cards = [
  {
    title: "Données de fin de séance",
    body: "Les cours affichés sont ceux de la dernière séance officielle, pas du temps réel.",
  },
  {
    title: "Simulation uniquement",
    body: "Le portefeuille est fictif. Aucun ordre n’est transmis à un intermédiaire.",
  },
  {
    title: "Pas de recommandations",
    body: "Un ratio ou une performance ne constitue pas un conseil d’investissement.",
  },
];

export function OnboardingDisclaimerPage() {
  const { completeOnboarding } = useAuth();
  const navigate = useNavigate();

  function onStart() {
    completeOnboarding();
    navigate("/");
  }

  return (
    <>
      <div>
        <h1 className={styles.title}>
          Ce que l&apos;outil fait, et ne fait pas
        </h1>
        <p className={styles.subtitle}>
          Trois règles à garder en tête avant de commencer.
        </p>
      </div>

      <div className={styles.cards}>
        {cards.map((card) => (
          <article key={card.title} className={styles.card}>
            <h2 className={styles.cardTitle}>{card.title}</h2>
            <p className={styles.cardBody}>{card.body}</p>
          </article>
        ))}
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => navigate("/onboarding/2")}>
          Retour
        </Button>
        <Button onClick={onStart}>Commencer ma première leçon</Button>
      </div>
    </>
  );
}
