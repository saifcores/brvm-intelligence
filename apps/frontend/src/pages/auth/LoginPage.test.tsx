import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "../../lib/auth/AuthContext";
import { ThemeProvider } from "../../lib/theme";
import { LoginPage } from "./LoginPage";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

beforeEach(() => {
  localStorage.clear();
});

function renderLogin() {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={["/connexion"]}>
          <Routes>
            <Route path="/connexion" element={<LoginPage />} />
            <Route path="/" element={<p>Home ok</p>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe("LoginPage", () => {
  it("rejects a short password", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText("Adresse e-mail"), "ada@example.com");
    await user.type(screen.getByLabelText("Mot de passe"), "short");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(
      screen.getByText("Mot de passe trop court (8 caractères au moins)."),
    ).toBeTruthy();
  });

  it("signs in and navigates home when onboarding is already done", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      "brvm.onboarding",
      JSON.stringify({
        level: "beginner",
        virtualCapital: 1_000_000,
        completedAt: "2026-12-01T00:00:00.000Z",
        step: 3,
      }),
    );

    renderLogin();

    await user.type(screen.getByLabelText("Adresse e-mail"), "ada@example.com");
    await user.type(screen.getByLabelText("Mot de passe"), "password1");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByText("Home ok")).toBeTruthy();
  });
});
