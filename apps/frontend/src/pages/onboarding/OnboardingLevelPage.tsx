import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui'
import { useAuth } from '../../lib/auth/AuthContext'
import type { ExperienceLevel } from '../../lib/auth/storage'
import styles from './onboarding.module.css'

const options: {
  id: ExperienceLevel
  title: string
  body: string
}[] = [
  {
    id: 'beginner',
    title: 'Je débute',
    body: 'Tu découvres la Bourse et les notions de base.',
  },
  {
    id: 'intermediate',
    title: "J'ai quelques notions",
    body: 'Tu connais actions, dividendes ou ordres, sans être expert.',
  },
  {
    id: 'experienced',
    title: "J'investis déjà",
    body: 'Tu veux surtout des données sourcées et un terrain d’entraînement.',
  },
]

export function OnboardingLevelPage() {
  const { onboarding, setLevel } = useAuth()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<ExperienceLevel | null>(
    onboarding.level,
  )

  function onContinue() {
    if (!selected) {
      return
    }
    setLevel(selected)
    navigate('/onboarding/2')
  }

  return (
    <>
      <div>
        <h1 className={styles.title}>Où en es-tu ?</h1>
        <p className={styles.subtitle}>
          On adaptera le rythme des leçons. Tu pourras changer plus tard.
        </p>
      </div>

      <div className={styles.options} role="radiogroup" aria-label="Niveau">
        {options.map((option) => {
          const isActive = selected === option.id
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              className={[styles.option, isActive ? styles.optionActive : '']
                .filter(Boolean)
                .join(' ')}
              onClick={() => setSelected(option.id)}
            >
              <div>
                <p className={styles.optionTitle}>{option.title}</p>
                <p className={styles.optionBody}>{option.body}</p>
              </div>
            </button>
          )
        })}
      </div>

      <div className={styles.actions}>
        <Button disabled={!selected} onClick={onContinue}>
          Continuer
        </Button>
      </div>
    </>
  )
}
