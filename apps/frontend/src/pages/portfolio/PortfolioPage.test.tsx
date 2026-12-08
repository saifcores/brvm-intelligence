import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "../../lib/auth/AuthContext";
import {
  saveAuthUser,
  saveFlags,
  saveOnboarding,
} from "../../lib/auth/storage";
import { clearPortfolio } from "../../lib/portfolio/storage";
import { PortfolioProvider } from "../../lib/portfolio/PortfolioContext";
import { ThemeProvider } from "../../lib/theme";
import { PortfolioPage } from "./PortfolioPage";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

beforeEach(() => {
  localStorage.clear();
  clearPortfolio();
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

function renderPortfolio(path = "/portfolio") {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <PortfolioProvider>
          <MemoryRouter initialEntries={[path]}>
            <PortfolioPage />
          </MemoryRouter>
        </PortfolioProvider>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe("PortfolioPage", () => {
  it("shows empty state then records a buy simulation", async () => {
    const user = userEvent.setup();
    renderPortfolio();

    expect(screen.getByText("Ton portefeuille simulé est prêt")).toBeTruthy();

    await user.click(
      screen.getByRole("button", { name: "Simuler un premier achat" }),
    );
    expect(
      screen.getByRole("heading", { name: "Simuler un achat" }),
    ).toBeTruthy();

    const quantity = screen.getByLabelText("Quantité");
    await user.clear(quantity);
    await user.type(quantity, "5");
    await user.click(
      screen.getByRole("button", { name: "Enregistrer la simulation" }),
    );

    expect(await screen.findByText("Positions")).toBeTruthy();
    expect(screen.getByText("Historique des simulations")).toBeTruthy();
  });
});
