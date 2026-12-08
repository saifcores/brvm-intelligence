import { NavLink } from "react-router-dom";
import { mobilePlusItems } from "../mocks/session";
import styles from "./page.module.css";

export function PlusPage() {
  return (
    <>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Plus</h1>
        <p className={styles.pageSubtitle}>
          Accès mobile aux sections hors barre inférieure.
        </p>
      </header>
      <nav className={styles.navSection} aria-label="Menu Plus">
        {mobilePlusItems.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) =>
              [styles.navLink, isActive ? styles.navLinkActive : ""]
                .filter(Boolean)
                .join(" ")
            }
          >
            <span className={styles.navLinkLabel}>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
