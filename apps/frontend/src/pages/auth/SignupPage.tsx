import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, TextField } from "../../components/ui";
import { useAuth } from "../../lib/auth/AuthContext";
import { AuthMarketingPanel } from "./AuthMarketingPanel";
import styles from "./auth.module.css";

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const result = signUp(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    navigate("/onboarding/1");
  }

  return (
    <div className={styles.layout}>
      <section className={styles.formPanel}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>BI</span>
          <span className={styles.brandName}>BRVM Intelligence</span>
        </div>
        <div>
          <h1 className={styles.title}>Créer ton compte</h1>
          <p className={styles.subtitle}>
            Un e-mail et un mot de passe suffisent. Tu choisiras ton niveau
            juste après.
          </p>
        </div>

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <TextField
            label="Adresse e-mail"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <TextField
            label="Mot de passe"
            name="password"
            type="password"
            autoComplete="new-password"
            hint="8 caractères au moins."
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}
          <div className={styles.formActions}>
            <Button type="submit">Créer mon compte</Button>
            <p className={styles.switchLine}>
              Déjà un compte ? <Link to="/connexion">Se connecter</Link>
            </p>
          </div>
        </form>

        <p className={styles.disclaimer}>
          Outil éducatif. Ne constitue pas un conseil en investissement.
        </p>
      </section>
      <AuthMarketingPanel />
    </div>
  );
}
