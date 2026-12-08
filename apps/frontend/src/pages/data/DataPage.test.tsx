import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "../../lib/auth/AuthContext";
import {
  saveAuthUser,
  saveFlags,
  saveOnboarding,
} from "../../lib/auth/storage";
import { DataProvider } from "../../lib/data/DataContext";
import { clearDataState } from "../../lib/data/storage";
import { ThemeProvider } from "../../lib/theme";
import { DataPage } from "./DataPage";
import { ImportPage } from "./ImportPage";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

beforeEach(() => {
  localStorage.clear();
  clearDataState();
  saveAuthUser({
    email: "ada@example.com",
    firstName: "Ada",
    createdAt: new Date().toISOString(),
  });
  saveOnboarding({
    level: "beginner",
    virtualCapital: 1_000_000,
    completedAt: new Date().toISOString(),
    step: 3,
  });
  saveFlags({ isFirstVisit: false, overviewMode: "normal" });
});

function renderData(path = "/data") {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/data" element={<DataPage />} />
              <Route path="/data/import" element={<ImportPage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe("DataPage", () => {
  it("shows freshness cards and seeded import journal", () => {
    renderData();

    expect(screen.getByRole("heading", { name: "Données" })).toBeTruthy();
    expect(screen.getByText("Dernière séance importée")).toBeTruthy();
    expect(screen.getByText("boc_20261204.pdf")).toBeTruthy();
    expect(
      screen.getByText("Bulletin officiel de la cote (BRVM)"),
    ).toBeTruthy();
  });

  it("runs the BOC import wizard through a partial result", async () => {
    const user = userEvent.setup();
    renderData("/data/import");

    expect(
      screen.getByRole("heading", { name: "Importer une séance" }),
    ).toBeTruthy();

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(["demo"], "boc_20261204.pdf", {
      type: "application/pdf",
    });
    await user.upload(input, file);

    expect(screen.getByText("Lignes lues")).toBeTruthy();
    expect(screen.getByText("Anomalies")).toBeTruthy();
    expect(screen.getByText("Symbole inconnu")).toBeTruthy();

    await user.click(
      screen.getByRole("button", { name: /Continuer avec 43 lignes/ }),
    );

    expect(
      screen.getByText(/La date lue dans le fichier diffère/),
    ).toBeTruthy();

    await user.click(screen.getByLabelText(/J'ai vérifié la date de séance/));
    await user.click(screen.getByRole("button", { name: /Valider/ }));

    expect(screen.getByText(/Import partiel : 43 lignes sur 46/)).toBeTruthy();
    expect(screen.getByText("Associer à une société")).toBeTruthy();

    await user.click(
      screen.getByRole("button", { name: "Retour aux données" }),
    );
    expect(screen.getByRole("heading", { name: "Données" })).toBeTruthy();
    expect(screen.getAllByText("43 sur 46").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Partiel").length).toBeGreaterThanOrEqual(2);
  });

  it("shows an unreadable state for scanned PDFs", async () => {
    const user = userEvent.setup();
    renderData("/data/import");

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(["scan"], "boc_20261127.pdf", {
      type: "application/pdf",
    });
    await user.upload(input, file);

    expect(
      screen.getByRole("heading", { name: /n'a pas pu être lu/ }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Choisir un autre fichier" }),
    ).toBeTruthy();
  });
});
