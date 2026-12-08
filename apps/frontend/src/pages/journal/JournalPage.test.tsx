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
import { JournalProvider } from "../../lib/journal/JournalContext";
import { clearJournal } from "../../lib/journal/storage";
import { ThemeProvider } from "../../lib/theme";
import { JournalEntryPage } from "./JournalEntryPage";
import { JournalPage } from "./JournalPage";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

beforeEach(() => {
  localStorage.clear();
  clearJournal();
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

function renderJournal(path = "/journal") {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <JournalProvider>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/journal/:entryId" element={<JournalEntryPage />} />
            </Routes>
          </MemoryRouter>
        </JournalProvider>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe("JournalPage", () => {
  it("shows seeded feed and opens an entry", async () => {
    const user = userEvent.setup();
    renderJournal();

    expect(screen.getByRole("heading", { name: "Journal" })).toBeTruthy();
    expect(
      screen.getByText("Pourquoi le PER de Sonatel est si bas ?"),
    ).toBeTruthy();

    await user.click(
      screen.getByRole("button", {
        name: /Renforcer SIBC après les résultats semestriels/,
      }),
    );
    expect(screen.getByText(/Ma thèse/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Terminer" })).toBeTruthy();
  });

  it("creates a new entry from the template path", async () => {
    const user = userEvent.setup();
    renderJournal("/journal/new");

    await user.type(screen.getByLabelText("Titre"), "Note de test sur le PER");
    await user.type(
      screen.getByLabelText("Ma thèse"),
      "Je vérifie le bénéfice récurrent.",
    );
    await user.click(screen.getByRole("button", { name: "Terminer" }));

    expect(await screen.findByText("Note de test sur le PER")).toBeTruthy();
  });
});
