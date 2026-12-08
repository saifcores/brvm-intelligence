import { EmptyState } from "../components/ui";
import styles from "./page.module.css";

type StubPageProps = {
  title: string;
  description: string;
};

export function StubPage({ title, description }: StubPageProps) {
  return (
    <>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>{title}</h1>
        <p className={styles.pageSubtitle}>{description}</p>
      </header>
      <EmptyState
        title="À construire"
        description="Cet écran est un placeholder du lot fondations. Le contenu métier arrivera dans un prochain lot."
      />
    </>
  );
}
