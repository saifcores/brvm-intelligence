import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  clearAuthUser,
  clearOnboarding,
  firstNameFromEmail,
  loadAuthUser,
  loadFlags,
  loadOnboarding,
  saveAuthUser,
  saveFlags,
  saveOnboarding,
  type AuthUser,
  type ExperienceLevel,
  type OnboardingState,
  type SessionFlags,
} from "./storage";

type AuthContextValue = {
  user: AuthUser | null;
  onboarding: OnboardingState;
  flags: SessionFlags;
  isAuthenticated: boolean;
  isOnboardingComplete: boolean;
  signIn: (
    email: string,
    password: string,
  ) => { ok: true } | { ok: false; error: string };
  signUp: (
    email: string,
    password: string,
  ) => { ok: true } | { ok: false; error: string };
  signOut: () => void;
  setLevel: (level: ExperienceLevel) => void;
  setVirtualCapital: (amount: number) => void;
  completeOnboarding: () => void;
  skipOnboarding: () => void;
  markVisited: () => void;
  resetFirstVisit: () => void;
  setOverviewMode: (mode: SessionFlags["overviewMode"]) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadAuthUser());
  const [onboarding, setOnboarding] = useState<OnboardingState>(() =>
    loadOnboarding(),
  );
  const [flags, setFlags] = useState<SessionFlags>(() => loadFlags());

  const persistOnboarding = useCallback((next: OnboardingState) => {
    setOnboarding(next);
    saveOnboarding(next);
  }, []);

  const persistFlags = useCallback((next: SessionFlags) => {
    setFlags(next);
    saveFlags(next);
  }, []);

  const signIn = useCallback((email: string, password: string) => {
    if (!validateEmail(email)) {
      return { ok: false as const, error: "Adresse e-mail invalide." };
    }
    if (password.length < 8) {
      return {
        ok: false as const,
        error: "Mot de passe trop court (8 caractères au moins).",
      };
    }

    const existing = loadAuthUser();
    const nextUser: AuthUser =
      existing && existing.email.toLowerCase() === email.trim().toLowerCase()
        ? existing
        : {
            email: email.trim().toLowerCase(),
            firstName: firstNameFromEmail(email),
            createdAt: new Date().toISOString(),
          };

    saveAuthUser(nextUser);
    setUser(nextUser);
    return { ok: true as const };
  }, []);

  const signUp = useCallback((email: string, password: string) => {
    if (!validateEmail(email)) {
      return { ok: false as const, error: "Adresse e-mail invalide." };
    }
    if (password.length < 8) {
      return {
        ok: false as const,
        error: "Mot de passe trop court (8 caractères au moins).",
      };
    }

    const nextUser: AuthUser = {
      email: email.trim().toLowerCase(),
      firstName: firstNameFromEmail(email),
      createdAt: new Date().toISOString(),
    };
    const nextOnboarding: OnboardingState = {
      level: null,
      virtualCapital: null,
      completedAt: null,
      step: 1,
    };
    const nextFlags: SessionFlags = {
      isFirstVisit: true,
      overviewMode: "normal",
    };

    saveAuthUser(nextUser);
    saveOnboarding(nextOnboarding);
    saveFlags(nextFlags);
    setUser(nextUser);
    setOnboarding(nextOnboarding);
    setFlags(nextFlags);
    return { ok: true as const };
  }, []);

  const signOut = useCallback(() => {
    clearAuthUser();
    clearOnboarding();
    setUser(null);
    setOnboarding({
      level: null,
      virtualCapital: null,
      completedAt: null,
      step: 1,
    });
  }, []);

  const setLevel = useCallback(
    (level: ExperienceLevel) => {
      persistOnboarding({ ...onboarding, level, step: 2 });
    },
    [onboarding, persistOnboarding],
  );

  const setVirtualCapital = useCallback(
    (amount: number) => {
      persistOnboarding({
        ...onboarding,
        virtualCapital: amount,
        step: 3,
      });
    },
    [onboarding, persistOnboarding],
  );

  const completeOnboarding = useCallback(() => {
    persistOnboarding({
      ...onboarding,
      completedAt: new Date().toISOString(),
      step: 3,
    });
  }, [onboarding, persistOnboarding]);

  const skipOnboarding = useCallback(() => {
    persistOnboarding({
      level: onboarding.level ?? "beginner",
      virtualCapital: onboarding.virtualCapital ?? 1_000_000,
      completedAt: new Date().toISOString(),
      step: 3,
    });
  }, [onboarding, persistOnboarding]);

  const markVisited = useCallback(() => {
    if (!flags.isFirstVisit) {
      return;
    }
    persistFlags({ ...flags, isFirstVisit: false });
  }, [flags, persistFlags]);

  const resetFirstVisit = useCallback(() => {
    persistFlags({ ...flags, isFirstVisit: true, overviewMode: "normal" });
  }, [flags, persistFlags]);

  const setOverviewMode = useCallback(
    (mode: SessionFlags["overviewMode"]) => {
      persistFlags({ ...flags, overviewMode: mode });
    },
    [flags, persistFlags],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      onboarding,
      flags,
      isAuthenticated: Boolean(user),
      isOnboardingComplete: Boolean(onboarding.completedAt),
      signIn,
      signUp,
      signOut,
      setLevel,
      setVirtualCapital,
      completeOnboarding,
      skipOnboarding,
      markVisited,
      resetFirstVisit,
      setOverviewMode,
    }),
    [
      user,
      onboarding,
      flags,
      signIn,
      signUp,
      signOut,
      setLevel,
      setVirtualCapital,
      completeOnboarding,
      skipOnboarding,
      markVisited,
      resetFirstVisit,
      setOverviewMode,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
