import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  useNavigate,
  useParams,
} from "react-router-dom";
import { Button, PriceChange, ProvenanceChip } from "../../components/ui";
import { useWatchlist } from "../../lib/watchlist";
import { formatFcfa, getCompany, marketSession } from "../../mocks/companies";
import styles from "./companies.module.css";

const tabs = [
  { path: "apercu", label: "Aperçu" },
  { path: "etats", label: "États financiers" },
  { path: "ratios", label: "Ratios" },
  { path: "dividendes", label: "Dividendes" },
  { path: "notes", label: "Mes notes" },
] as const;

export function CompanyPage() {
  const { ticker = "" } = useParams();
  const company = getCompany(ticker);
  const navigate = useNavigate();
  const { isWatched, toggle } = useWatchlist();

  if (!company) {
    return <Navigate to="/companies" replace />;
  }

  const watched = isWatched(company.ticker);

  return (
    <div className={styles.page}>
      <p className={styles.breadcrumb}>
        <Link to="/companies">Companies</Link> · {company.ticker}
      </p>

      <header className={styles.companyHeader}>
        <div>
          <div className={styles.ticker}>{company.ticker}</div>
          <h1 className={styles.companyTitle}>{company.name}</h1>
          <p className={styles.cardMeta}>
            {company.country} · {company.sector}
          </p>
          <p className={styles.blurb}>{company.blurb}</p>
          <div style={{ marginTop: 12 }}>
            <strong style={{ fontSize: 20 }}>
              {formatFcfa(company.last)} FCFA
            </strong>{" "}
            <PriceChange value={company.changePct} />
            <div style={{ marginTop: 6 }}>
              <ProvenanceChip
                source={marketSession.source}
                asOf={`${marketSession.asOf} · Officielle`}
              />
            </div>
          </div>
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => toggle(company.ticker)}>
            {watched ? "Retirer de ma liste" : "Ajouter à ma liste"}
          </Button>
          <Button onClick={() => navigate(`/portfolio?buy=${company.ticker}`)}>
            Simuler un achat
          </Button>
        </div>
      </header>

      <nav className={styles.tabs} aria-label="Sections de la fiche">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              [styles.tab, isActive ? styles.tabActive : ""]
                .filter(Boolean)
                .join(" ")
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <Outlet context={{ ticker: company.ticker }} />
    </div>
  );
}
