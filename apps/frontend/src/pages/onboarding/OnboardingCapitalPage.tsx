import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, TextField } from "../../components/ui";
import { useAuth } from "../../lib/auth/AuthContext";
import styles from "./onboarding.module.css";

const presets = [500_000, 1_000_000, 5_000_000];

function formatFcfa(value: number): string {
  return `${value.toLocaleString("fr-FR")}\u00a0FCFA`;
}

export function OnboardingCapitalPage() {
  const { onboarding, setVirtualCapital } = useAuth();
  const navigate = useNavigate();
  const [preset, setPreset] = useState<number | null>(
    onboarding.virtualCapital && presets.includes(onboarding.virtualCapital)
      ? onboarding.virtualCapital
      : 1_000_000,
  );
  const [custom, setCustom] = useState(
    onboarding.virtualCapital && !presets.includes(onboarding.virtualCapital)
      ? String(onboarding.virtualCapital)
      : "",
  );

  const amount = custom.trim()
    ? Number(custom.replace(/\s/g, ""))
    : (preset ?? 0);
  const isValid = Number.isFinite(amount) && amount >= 100_000;

  function onContinue() {
    if (!isValid) {
      return;
    }
    setVirtualCapital(amount);
    navigate("/onboarding/3");
  }

  return (
    <>
      <div>
        <h1 className={styles.title}>Ton capital d&apos;entraînement</h1>
        <p className={styles.subtitle}>
          Choisis un montant fictif pour simuler achats et ventes.
        </p>
      </div>

      <span className={styles.badge}>Fictif — aucun argent réel</span>

      <div className={styles.presets}>
        {presets.map((value) => {
          const isActive = !custom && preset === value;
          return (
            <button
              key={value}
              type="button"
              className={[styles.preset, isActive ? styles.presetActive : ""]
                .filter(Boolean)
                .join(" ")}
              onClick={() => {
                setPreset(value);
                setCustom("");
              }}
            >
              {formatFcfa(value)}
            </button>
          );
        })}
      </div>

      <TextField
        label="Ou un montant libre"
        name="customAmount"
        inputMode="numeric"
        placeholder="Ex. 2 500 000"
        value={custom}
        onChange={(event) => {
          setCustom(event.target.value);
          setPreset(null);
        }}
        hint="Minimum 100 000 FCFA."
        error={
          custom.trim() && !isValid
            ? "Montant invalide (minimum 100 000 FCFA)."
            : undefined
        }
      />

      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => navigate("/onboarding/1")}>
          Retour
        </Button>
        <Button disabled={!isValid} onClick={onContinue}>
          Continuer
        </Button>
      </div>
    </>
  );
}
