import { useEffect, useState } from "react";
import { ErrorState, Skeleton } from "../components/ui";
import styles from "./page.module.css";

type ApiState = "loading" | "ok" | "error";

type HealthReport = {
  status?: string;
  database?: string;
};

const statusCopy: Record<ApiState, string> = {
  loading: "Vérification en cours.",
  ok: "API disponible, base de données joignable.",
  error: "API ou base de données indisponible.",
};

function apiUrl(): string {
  const base = import.meta.env.VITE_API_URL ?? "";
  return `${base}/api/health`;
}

export function DevHealthPage() {
  const [state, setState] = useState<ApiState>("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadHealth() {
      try {
        const response = await fetch(apiUrl(), { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Vérification santé échouée (${response.status})`);
        }
        const body = (await response.json()) as HealthReport;
        if (body.database !== "up") {
          throw new Error("Base de données indisponible");
        }
        setState("ok");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setState("error");
      }
    }

    void loadHealth();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>État de l&apos;API</h1>
        <p className={styles.pageSubtitle}>
          Écran technique — vérifie `GET /api/health`.
        </p>
      </header>

      {state === "loading" ? (
        <Skeleton height={72} />
      ) : state === "ok" ? (
        <p aria-live="polite">{statusCopy.ok}</p>
      ) : (
        <ErrorState title="Indisponible" description={statusCopy.error} />
      )}
    </>
  );
}
