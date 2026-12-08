import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function RequireAuth() {
  const { isAuthenticated, isOnboardingComplete, onboarding } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/connexion" replace state={{ from: location }} />
  }

  if (!isOnboardingComplete) {
    return (
      <Navigate to={`/onboarding/${onboarding.step}`} replace />
    )
  }

  return <Outlet />
}

export function RequireGuest() {
  const { isAuthenticated, isOnboardingComplete, onboarding } = useAuth()

  if (isAuthenticated && !isOnboardingComplete) {
    return <Navigate to={`/onboarding/${onboarding.step}`} replace />
  }

  if (isAuthenticated && isOnboardingComplete) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export function RequireOnboarding() {
  const { isAuthenticated, isOnboardingComplete } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/connexion" replace />
  }

  if (isOnboardingComplete) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
