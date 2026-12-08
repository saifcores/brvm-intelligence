import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/shell/AppShell";
import { AuthProvider } from "./lib/auth/AuthContext";
import {
  RequireAuth,
  RequireGuest,
  RequireOnboarding,
} from "./lib/auth/RequireAuth";
import { AcademyProvider } from "./lib/academy/AcademyContext";
import { DataProvider } from "./lib/data/DataContext";
import { JournalProvider } from "./lib/journal/JournalContext";
import { PortfolioProvider } from "./lib/portfolio/PortfolioContext";
import { ThemeProvider } from "./lib/theme";
import { WatchlistProvider } from "./lib/watchlist";
import { DataPage } from "./pages/data/DataPage";
import { ImportPage } from "./pages/data/ImportPage";
import { AcademyPage } from "./pages/academy/AcademyPage";
import { ExercisePage } from "./pages/academy/ExercisePage";
import { LessonPage } from "./pages/academy/LessonPage";
import { QuizPage } from "./pages/academy/QuizPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { SignupPage } from "./pages/auth/SignupPage";
import { CompaniesPage } from "./pages/companies/CompaniesPage";
import { CompanyPage } from "./pages/companies/CompanyPage";
import { ApercuTab } from "./pages/companies/tabs/ApercuTab";
import { DividendesTab } from "./pages/companies/tabs/DividendesTab";
import { EtatsTab } from "./pages/companies/tabs/EtatsTab";
import { NotesTab } from "./pages/companies/tabs/NotesTab";
import { RatiosTab } from "./pages/companies/tabs/RatiosTab";
import { DevComponentsPage } from "./pages/DevComponentsPage";
import { DevHealthPage } from "./pages/DevHealthPage";
import { DividendsPage } from "./pages/dividends/DividendsPage";
import { GlossaryPage } from "./pages/glossary/GlossaryPage";
import { JournalEntryPage } from "./pages/journal/JournalEntryPage";
import { JournalPage } from "./pages/journal/JournalPage";
import { MarketPage } from "./pages/market/MarketPage";
import { OnboardingCapitalPage } from "./pages/onboarding/OnboardingCapitalPage";
import { OnboardingDisclaimerPage } from "./pages/onboarding/OnboardingDisclaimerPage";
import { OnboardingLayout } from "./pages/onboarding/OnboardingLayout";
import { OnboardingLevelPage } from "./pages/onboarding/OnboardingLevelPage";
import { OverviewPage } from "./pages/overview/OverviewPage";
import { PlusPage } from "./pages/PlusPage";
import { PortfolioPage } from "./pages/portfolio/PortfolioPage";
import { SettingsPage } from "./pages/SettingsPage";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WatchlistProvider>
          <PortfolioProvider>
            <AcademyProvider>
              <JournalProvider>
                <DataProvider>
                  <BrowserRouter>
                    <Routes>
                      <Route element={<RequireGuest />}>
                        <Route path="connexion" element={<LoginPage />} />
                        <Route path="inscription" element={<SignupPage />} />
                      </Route>

                      <Route element={<RequireOnboarding />}>
                        <Route path="onboarding" element={<OnboardingLayout />}>
                          <Route index element={<Navigate to="1" replace />} />
                          <Route path="1" element={<OnboardingLevelPage />} />
                          <Route path="2" element={<OnboardingCapitalPage />} />
                          <Route
                            path="3"
                            element={<OnboardingDisclaimerPage />}
                          />
                        </Route>
                      </Route>

                      <Route element={<RequireAuth />}>
                        <Route element={<AppShell />}>
                          <Route index element={<OverviewPage />} />
                          <Route path="academy" element={<AcademyPage />} />
                          <Route
                            path="academy/levels/:levelId"
                            element={<AcademyPage />}
                          />
                          <Route
                            path="academy/lessons/:lessonId"
                            element={<LessonPage />}
                          />
                          <Route
                            path="academy/lessons/:lessonId/quiz"
                            element={<QuizPage />}
                          />
                          <Route
                            path="academy/exercises/:exerciseId"
                            element={<ExercisePage />}
                          />
                          <Route path="market" element={<MarketPage />} />
                          <Route path="companies" element={<CompaniesPage />} />
                          <Route
                            path="companies/:ticker"
                            element={<CompanyPage />}
                          >
                            <Route
                              index
                              element={<Navigate to="apercu" replace />}
                            />
                            <Route path="apercu" element={<ApercuTab />} />
                            <Route path="etats" element={<EtatsTab />} />
                            <Route path="ratios" element={<RatiosTab />} />
                            <Route
                              path="dividendes"
                              element={<DividendesTab />}
                            />
                            <Route path="notes" element={<NotesTab />} />
                          </Route>
                          <Route path="portfolio" element={<PortfolioPage />} />
                          <Route path="dividends" element={<DividendsPage />} />
                          <Route path="journal" element={<JournalPage />} />
                          <Route
                            path="journal/:entryId"
                            element={<JournalEntryPage />}
                          />
                          <Route path="glossary" element={<GlossaryPage />} />
                          <Route path="data" element={<DataPage />} />
                          <Route path="data/import" element={<ImportPage />} />
                          <Route path="settings" element={<SettingsPage />} />
                          <Route path="plus" element={<PlusPage />} />
                          <Route
                            path="dev/health"
                            element={<DevHealthPage />}
                          />
                          <Route
                            path="dev/components"
                            element={<DevComponentsPage />}
                          />
                        </Route>
                      </Route>

                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </BrowserRouter>
                </DataProvider>
              </JournalProvider>
            </AcademyProvider>
          </PortfolioProvider>
        </WatchlistProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
