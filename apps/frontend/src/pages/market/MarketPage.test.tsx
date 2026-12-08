import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { WatchlistProvider } from "../../lib/watchlist";
import { ThemeProvider } from "../../lib/theme";
import { MarketPage } from "./MarketPage";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

beforeEach(() => {
  localStorage.clear();
});

function renderMarket() {
  return render(
    <ThemeProvider>
      <WatchlistProvider>
        <MemoryRouter>
          <MarketPage />
        </MemoryRouter>
      </WatchlistProvider>
    </ThemeProvider>,
  );
}

describe("MarketPage", () => {
  it("renders the session table with Sonatel", () => {
    renderMarket();
    expect(screen.getByRole("heading", { name: "Market" })).toBeTruthy();
    expect(screen.getByText("SNTS")).toBeTruthy();
    expect(screen.getByText("Sonatel")).toBeTruthy();
  });

  it("shows empty state when filters match nothing", async () => {
    const user = userEvent.setup();
    renderMarket();

    await user.type(
      screen.getByPlaceholderText("Symbole ou société"),
      "zzzz-unknown",
    );

    expect(
      await screen.findByText("Aucune société ne correspond"),
    ).toBeTruthy();
  });
});
