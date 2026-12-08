import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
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
import { AcademyPage } from "./AcademyPage";
import { LessonPage } from "./LessonPage";
import { QuizPage } from "./QuizPage";
import { GlossaryPage } from "../glossary/GlossaryPage";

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
  saveFlags({ isFirstVisit: false, overviewMode: "normal" });
});

function renderAcademy(path = "/academy") {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <AcademyProvider>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/academy" element={<AcademyPage />} />
              <Route
                path="/academy/levels/:levelId"
                element={<AcademyPage />}
              />
              <Route
                path="/academy/lessons/:lessonId"
                element={<LessonPage />}
              />
              <Route
                path="/academy/lessons/:lessonId/quiz"
                element={<QuizPage />}
              />
              <Route path="/glossary" element={<GlossaryPage />} />
            </Routes>
          </MemoryRouter>
        </AcademyProvider>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe("Academy L5", () => {
  it("shows hub with levels and resume card", () => {
    renderAcademy();
    expect(screen.getByRole("heading", { name: "Académie" })).toBeTruthy();
    expect(screen.getByText("Comprendre la BRVM et l’UEMOA")).toBeTruthy();
    expect(screen.getByText("Reprendre")).toBeTruthy();
    expect(screen.getByText(/Qu’est-ce qu’un dividende/)).toBeTruthy();
    expect(screen.getByText(/9 leçons étudiées/)).toBeTruthy();
  });

  it("opens a lesson and reaches the quiz", async () => {
    const user = userEvent.setup();
    renderAcademy("/academy/lessons/l2-4");

    expect(
      screen.getByRole("heading", { name: /Qu’est-ce qu’un dividende/ }),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "À retenir" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Passer au quiz" }));
    expect(screen.getByText(/Qui décide du versement/)).toBeTruthy();
    expect(
      (
        screen.getByRole("button", {
          name: "Valider ma réponse",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });

  it("filters glossary terms", async () => {
    const user = userEvent.setup();
    renderAcademy("/glossary");

    expect(screen.getByRole("heading", { name: "Glossaire" })).toBeTruthy();
    expect(screen.getByText("Date de détachement")).toBeTruthy();

    await user.type(screen.getByLabelText("Rechercher un terme"), "PER");
    expect(screen.getByText("PER")).toBeTruthy();
    expect(screen.queryByText("Date de détachement")).toBeNull();
  });
});
