import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "../../lib/theme";
import { WatchlistProvider } from "../../lib/watchlist";
import { MarketPage } from "./MarketPage";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("API down")));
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
  it("falls back to demo quotes with an explicit fictive banner", async () => {
    renderMarket();
    expect(screen.getByRole("heading", { name: "Marché" })).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByText(/démonstration \(fictives\)/i)).toBeTruthy();
    });
    expect(screen.getByText("SNTS")).toBeTruthy();
    expect(screen.getByText("Sonatel")).toBeTruthy();
  });

  it("shows empty state when filters match nothing", async () => {
    const user = userEvent.setup();
    renderMarket();

    await waitFor(() => {
      expect(screen.getByText("SNTS")).toBeTruthy();
    });

    await user.type(
      screen.getByPlaceholderText("Symbole ou société"),
      "zzzz-unknown",
    );

    expect(
      await screen.findByText("Aucune société ne correspond"),
    ).toBeTruthy();
  });

  it("renders API instruments when the market endpoint responds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => [
          {
            id: "inst_1",
            symbol: "SNTS",
            name: "Sonatel",
            createdAt: "2026-01-01T00:00:00.000Z",
          },
        ],
      }),
    );

    renderMarket();

    await waitFor(() => {
      expect(screen.getByText(/données importées/i)).toBeTruthy();
    });
    expect(screen.getByText("SNTS")).toBeTruthy();
    expect(screen.queryByText(/démonstration \(fictives\)/i)).toBeNull();
  });
});
