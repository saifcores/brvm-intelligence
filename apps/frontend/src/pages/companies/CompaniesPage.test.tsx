import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { WatchlistProvider } from "../../lib/watchlist";
import { ThemeProvider } from "../../lib/theme";
import { CompaniesPage } from "./CompaniesPage";
import { CompanyPage } from "./CompanyPage";
import { ApercuTab } from "./tabs/ApercuTab";
import { RatiosTab } from "./tabs/RatiosTab";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

beforeEach(() => {
  localStorage.clear();
});

describe("Companies", () => {
  it("lists companies and opens a dossier", async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <WatchlistProvider>
          <MemoryRouter initialEntries={["/companies"]}>
            <Routes>
              <Route path="/companies" element={<CompaniesPage />} />
              <Route path="/companies/:ticker" element={<CompanyPage />}>
                <Route index element={<ApercuTab />} />
                <Route path="apercu" element={<ApercuTab />} />
                <Route path="ratios" element={<RatiosTab />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </WatchlistProvider>
      </ThemeProvider>,
    );

    expect(screen.getByRole("heading", { name: "Companies" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Sonatel/i }));
    expect(await screen.findByText(/Opérateur télécoms leader/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ratios" })).toBeTruthy();
  });

  it("shows unavailable PER for ETIT", async () => {
    render(
      <ThemeProvider>
        <WatchlistProvider>
          <MemoryRouter initialEntries={["/companies/ETIT/ratios"]}>
            <Routes>
              <Route path="/companies/:ticker" element={<CompanyPage />}>
                <Route path="ratios" element={<RatiosTab />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </WatchlistProvider>
      </ThemeProvider>,
    );

    expect(
      await screen.findByText(/Bénéfice par action indisponible/),
    ).toBeTruthy();
  });
});
