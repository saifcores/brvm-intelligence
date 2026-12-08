export type ExperienceLevel = "beginner" | "intermediate" | "experienced";

export type AuthUser = {
  email: string;
  firstName: string;
  createdAt: string;
};

export type OnboardingState = {
  level: ExperienceLevel | null;
  virtualCapital: number | null;
  completedAt: string | null;
  step: 1 | 2 | 3;
};

export type SessionFlags = {
  /** False once the user leaves the first-visit checklist path. */
  isFirstVisit: boolean;
  /** Interrupteur démo pour variantes chargement/anciennes de la vue d'ensemble. */
  overviewMode: "normal" | "loading" | "stale";
};

const AUTH_KEY = "brvm.auth";
const ONBOARDING_KEY = "brvm.onboarding";
const FLAGS_KEY = "brvm.flags";

const defaultOnboarding: OnboardingState = {
  level: null,
  virtualCapital: null,
  completedAt: null,
  step: 1,
};

const defaultFlags: SessionFlags = {
  isFirstVisit: true,
  overviewMode: "normal",
};

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota / private mode
  }
}

export function loadAuthUser(): AuthUser | null {
  return readJson<AuthUser>(AUTH_KEY);
}

export function saveAuthUser(user: AuthUser) {
  writeJson(AUTH_KEY, user);
}

export function clearAuthUser() {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {
    // ignore
  }
}

export function loadOnboarding(): OnboardingState {
  return readJson<OnboardingState>(ONBOARDING_KEY) ?? { ...defaultOnboarding };
}

export function saveOnboarding(state: OnboardingState) {
  writeJson(ONBOARDING_KEY, state);
}

export function clearOnboarding() {
  try {
    localStorage.removeItem(ONBOARDING_KEY);
  } catch {
    // ignore
  }
}

export function loadFlags(): SessionFlags {
  return { ...defaultFlags, ...readJson<SessionFlags>(FLAGS_KEY) };
}

export function saveFlags(flags: SessionFlags) {
  writeJson(FLAGS_KEY, flags);
}

export function firstNameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "investisseur";
  const token = local.split(/[._-]/)[0] ?? local;
  if (!token) {
    return "Investisseur";
  }
  return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
}
