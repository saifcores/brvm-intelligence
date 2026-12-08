import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "../../lib/auth/AuthContext";
import {
  saveAuthUser,
  saveFlags,
  saveOnboarding,
} from "../../lib/auth/storage";
import { ThemeProvider } from "../../lib/theme";
import { AppShell } from "./AppShell";

beforeEach(() => {
  localStorage.clear();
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

describe("AppShell", () => {
  it("renders primary navigation links", () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={["/"]}>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<p>Contenu vue d&apos;ensemble</p>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>,
    );

    const sidebar = screen.getByRole("navigation", {
      name: "Navigation principale",
    });
    expect(sidebar).toBeTruthy();
    expect(
      Array.from(sidebar.querySelectorAll("a")).some((link) =>
        link.textContent?.includes("Vue d'ensemble"),
      ),
    ).toBe(true);
    expect(
      Array.from(sidebar.querySelectorAll("a")).some((link) =>
        link.textContent?.includes("Portefeuille"),
      ),
    ).toBe(true);
    expect(screen.getByText("Contenu vue d'ensemble")).toBeTruthy();
  });
});
