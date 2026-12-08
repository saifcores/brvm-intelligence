import { Outlet, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../lib/auth/AuthContext'
import styles from './onboarding.module.css'

export function OnboardingLayout() {
  const { step } = useParams()
  const navigate = useNavigate()
  const { skipOnboarding } = useAuth()
  const current = Number(step) || 1

  function onSkip() {
    skipOnboarding()
    navigate('/')
  }

  return (
    <div className={styles.layout}>
      <header className={styles.top}>
        <span className={styles.brand}>BRVM Intelligence</span>
        <div className={styles.stepMeta}>
          <span>
            Étape {current} sur 3
          </span>
          <button type="button" className={styles.skip} onClick={onSkip}>
            Passer
          </button>
        </div>
      </header>
      <div className={styles.content}>
        <Outlet />
      </div>
      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement.
      </p>
    </div>
  )
}
