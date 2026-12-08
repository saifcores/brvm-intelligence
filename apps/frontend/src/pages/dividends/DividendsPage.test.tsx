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
import { WatchlistProvider } from "../../lib/watchlist";
import { DividendsPage } from "./DividendsPage";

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

function renderDividends() {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <WatchlistProvider>
          <PortfolioProvider>
            <MemoryRouter>
              <DividendsPage />
            </MemoryRouter>
          </PortfolioProvider>
        </WatchlistProvider>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe("DividendsPage", () => {
  it("lists December events and shows unconfirmed detail", async () => {
    const user = userEvent.setup();
    renderDividends();

    expect(screen.getByRole("heading", { name: "Dividendes" })).toBeTruthy();
    expect(screen.getAllByText("SGBC").length).toBeGreaterThan(0);
    expect(screen.getByText(/Dates à confirmer/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Mois" }));
    expect(screen.getByLabelText("Calendrier du mois")).toBeTruthy();
  });
});
