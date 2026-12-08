import { FreshnessBadge } from "../ui";
import { useAuth } from "../../lib/auth/AuthContext";
import { useTheme } from "../../lib/theme";
import { sessionFreshness } from "../../mocks/session";
import styles from "./shell.module.css";

type TopBarProps = {
  onOpenSearch: () => void;
};

export function TopBar({ onOpenSearch }: TopBarProps) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const initials = (user?.firstName ?? "BI").slice(0, 2).toUpperCase();

  return (
    <header className={styles.topbar}>
      <button
        type="button"
        className={styles.searchTrigger}
        aria-label="Ouvrir la recherche globale"
        onClick={onOpenSearch}
      >
        <SearchIcon />
        <span>Rechercher une société, un terme, une leçon</span>
        <kbd>Ctrl K</kbd>
      </button>

      <div className={styles.topbarActions}>
        <FreshnessBadge
          status={sessionFreshness.status}
          label={sessionFreshness.label}
        />
        <button
          type="button"
          className={styles.iconButton}
          onClick={toggleTheme}
          aria-label={
            theme === "light"
              ? "Activer le thème sombre"
              : "Activer le thème clair"
          }
        >
          {theme === "light" ? "☾" : "☀"}
        </button>
        <span className={styles.avatar} aria-hidden="true">
          {initials}
        </span>
      </div>
    </header>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}
