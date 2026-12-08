import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AcademyProvider } from "../../lib/academy/AcademyContext";
import { clearAcademyProgress } from "../../lib/academy/storage";
import { AuthProvider } from "../../lib/auth/AuthContext";
import {
  saveAuthUser,
  saveFlags,
  saveOnboarding,
} from "../../lib/auth/storage";
import { ThemeProvider } from "../../lib/theme";
import { OverviewPage } from "./OverviewPage";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

beforeEach(() => {
  localStorage.clear();
  clearAcademyProgress();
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
});

function renderOverview() {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <AcademyProvider>
          <MemoryRouter>
            <OverviewPage />
          </MemoryRouter>
        </AcademyProvider>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe("OverviewPage", () => {
  it("shows the first-visit checklist", () => {
    saveFlags({ isFirstVisit: true, overviewMode: "normal" });
    renderOverview();
    expect(screen.getByText("Bienvenue, Ada")).toBeTruthy();
    expect(screen.getByText("Par où commencer ?")).toBeTruthy();
  });

  it("shows the returning overview", () => {
    saveFlags({ isFirstVisit: false, overviewMode: "normal" });
    renderOverview();
    expect(screen.getByText("Bonjour Ada")).toBeTruthy();
    expect(screen.getByText("Ma liste de suivi")).toBeTruthy();
    expect(screen.getByText("Mon portefeuille · Simulé")).toBeTruthy();
  });
});
