import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button, TextField } from '../../components/ui'
import { checkExerciseAnswer } from '../../lib/academy/compute'
import { practicalExercise } from '../../mocks/academy'
import styles from './academy.module.css'

export function ExercisePage() {
  const { exerciseId = '' } = useParams()
  const navigate = useNavigate()
  const [per, setPer] = useState('')
  const [period, setPeriod] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  if (exerciseId !== practicalExercise.id) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Exercice introuvable</h1>
        <Button variant="secondary" onClick={() => navigate('/academy')}>
          Retour à l&apos;académie
        </Button>
      </div>
    )
  }

  function verify() {
    const result = checkExerciseAnswer(
      per,
      period,
      practicalExercise.expectedPer,
      practicalExercise.expectedPeriod,
      practicalExercise.tolerance,
    )
    if (!result.ok) {
      setSuccess(false)
      setError(result.error)
      return
    }
    setError(null)
    setSuccess(true)
  }

  return (
    <div className={styles.page}>
      <p className={styles.crumb}>
        <Link to="/academy">Académie</Link>
        <span>·</span>
        <span>{practicalExercise.levelLabel}</span>
      </p>

      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{practicalExercise.title}</h1>
          <p className={styles.subtitle}>{practicalExercise.intro}</p>
        </div>
      </header>

      <div className={styles.steps}>
        {practicalExercise.steps.map((step, index) => (
          <div key={step.title} className={styles.step}>
            <span className={styles.stepIndex}>{index + 1}</span>
            <div>
              <p className={styles.levelTitle}>{step.title}</p>
              <p className={styles.cardMeta}>{step.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <Button
          variant="secondary"
          onClick={() =>
            navigate(`/companies/${practicalExercise.companyTicker}/ratios`)
          }
        >
          Ouvrir la fiche {practicalExercise.companyName}
        </Button>
      </div>

      <div className={styles.formRow}>
        <TextField
          label="PER trouvé"
          name="per"
          value={per}
          onChange={(event) => setPer(event.target.value)}
          placeholder="ex. 9,42"
        />
        <TextField
          label="Pour quel exercice ?"
          name="period"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          placeholder="ex. 2025"
        />
      </div>

      {error ? (
        <p role="alert" style={{ color: 'var(--color-down)', margin: 0 }}>
          {error}
        </p>
      ) : null}
      {success ? (
        <div className={`${styles.feedback} ${styles.feedbackOk}`}>
          <p className={styles.feedbackTitle}>Bien lu.</p>
          <p className={styles.body}>
            Le PER de {practicalExercise.companyName} est{' '}
            {practicalExercise.expectedPer.toFixed(2).replace('.', ',')}× sur
            l&apos;exercice {practicalExercise.expectedPeriod}.
          </p>
        </div>
      ) : null}

      <div className={styles.actions}>
        <Button onClick={verify}>Vérifier</Button>
      </div>
      <p className={styles.cardMeta}>
        Tu peux te tromper : on t&apos;explique la bonne lecture.
      </p>
      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement.
      </p>
    </div>
  )
}
