import { useNavigate, useOutletContext } from "react-router-dom";
import { Button, EmptyState } from "../../../components/ui";
import { getProfile } from "../../../mocks/companies";
import styles from "../companies.module.css";

type Ctx = { ticker: string };

export function NotesTab() {
  const { ticker } = useOutletContext<Ctx>();
  const profile = getProfile(ticker);
  const navigate = useNavigate();

  return (
    <div className={styles.section}>
      <p className={styles.cardMeta}>
        Ces notes sont visibles par toi seul. Pour une thèse complète avec date
        de relecture, ouvre le Journal.
      </p>
      <div>
        <Button
          onClick={() =>
            navigate(`/journal/new?ticker=${encodeURIComponent(ticker)}`)
          }
        >
          Noter ma décision
        </Button>
      </div>

      {profile.notes.length === 0 ? (
        <EmptyState
          title="Aucune note pour l’instant"
          description="Capture une analyse ou une leçon apprise après avoir lu la fiche."
        />
      ) : (
        <div className={styles.notes}>
          {profile.notes.map((note) => (
            <article key={note.id} className={styles.note}>
              <div className={styles.noteMeta}>
                <span>{note.type}</span>
                <span>{note.date}</span>
                <Button variant="ghost">Modifier</Button>
              </div>
              <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>{note.title}</h3>
              <p className={styles.bannerBody}>{note.body}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
