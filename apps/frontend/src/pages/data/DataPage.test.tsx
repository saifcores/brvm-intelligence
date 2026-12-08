import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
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
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("API down")));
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
  it("shows a demo banner and seeded import journal when API is down", async () => {
    renderData();

    expect(screen.getByRole("heading", { name: "Données" })).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByText(/démonstration \(fictives\)/i)).toBeTruthy();
    });
    expect(screen.getByText("boc_20261204.pdf")).toBeTruthy();
  });

  it("uploads a CSV via the API and shows a partial result", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("API down"))
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          id: "batch_partial",
          fileName: "eod.csv",
          contentChecksum: "abc123",
          status: "partial",
          acceptedCount: 43,
          rejectedCount: 3,
          importedAt: "2026-12-05T12:00:00.000Z",
          alreadyProcessed: false,
          dataSource: { code: "csv_eod", category: "imported" },
          issues: [
            { rowNumber: 12, reason: "symbol est obligatoire" },
            {
              rowNumber: 18,
              reason: "close doit être un nombre décimal positif ou nul",
            },
          ],
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    renderData("/data/import");

    expect(
      screen.getByRole("heading", { name: "Importer une séance" }),
    ).toBeTruthy();
    expect(screen.getByText(/PDF du BOC/)).toBeTruthy();

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(
      ["symbol,session_date,close\nSNTS,2026-12-05,100\n"],
      "eod.csv",
      { type: "text/csv" },
    );
    await user.upload(input, file);
    await user.click(screen.getByRole("button", { name: "Envoyer le CSV" }));

    await waitFor(() => {
      expect(
        screen.getByText(/Import partiel : 43 lignes acceptées/),
      ).toBeTruthy();
    });
    expect(screen.getByText("symbol est obligatoire")).toBeTruthy();
  });

  it("rejects a non-CSV selection at the input level", async () => {
    renderData("/data/import");
    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    expect(input.accept).toContain(".csv");
  });
});
