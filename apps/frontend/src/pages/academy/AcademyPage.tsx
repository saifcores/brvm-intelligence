import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/ui'
import { useAcademy } from '../../lib/academy/AcademyContext'
import {
  TOTAL_LESSON_COUNT,
  getLesson,
  getLevel,
  practicalExercise,
} from '../../mocks/academy'
import styles from './academy.module.css'

function statusBadge(status: 'not_started' | 'in_progress' | 'completed') {
  if (status === 'completed') {
    return <span className={`${styles.badge} ${styles.badgeDone}`}>Terminé</span>
  }
  if (status === 'in_progress') {
    return (
      <span className={`${styles.badge} ${styles.badgeActive}`}>En cours</span>
    )
  }
  return <span className={styles.badge}>À découvrir</span>
}

export function AcademyPage() {
  const navigate = useNavigate()
  const { levelId } = useParams()
  const { levels, resume, completedCount } = useAcademy()
  const selectedLevel = levelId ? getLevel(levelId) : null
  const selectedView = levels.find((item) => item.level.id === levelId)

  if (selectedLevel && selectedView) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <p className={styles.cardMeta}>
              <button
                type="button"
                className={styles.badge}
                onClick={() => navigate('/academy')}
              >
                ← Académie
              </button>
            </p>
            <h1 className={styles.title}>
              {selectedLevel.code} · {selectedLevel.title}
            </h1>
            <p className={styles.subtitle}>
              {selectedLevel.lessonCount} leçons · {selectedLevel.durationMin}{' '}
              min · aucun prérequis imposé
            </p>
          </div>
          {statusBadge(selectedView.status)}
        </header>

        <div className={styles.lessonList}>
          {selectedLevel.lessonIds.map((id) => {
            const lesson = getLesson(id)
            if (!lesson) {
              return null
            }
            return (
              <LevelLessonRow
                key={id}
                lessonId={id}
                title={lesson.title}
                order={lesson.order}
                durationMin={lesson.durationMin}
              />
            )
          })}
        </div>
        <p className={styles.disclaimer}>
          Outil éducatif. Ne constitue pas un conseil en investissement.
        </p>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Académie</h1>
          <p className={styles.subtitle}>
            Six niveaux, du fonctionnement de la BRVM à la gestion du risque. Tu
            peux ouvrir n&apos;importe quelle leçon.
          </p>
        </div>
      </header>

      <div className={styles.layout}>
        <div className={styles.stack}>
          {levels.map((item) => (
            <button
              key={item.level.id}
              type="button"
              className={styles.levelRow}
              onClick={() => navigate(`/academy/levels/${item.level.id}`)}
            >
              <span className={styles.levelCode}>{item.level.code}</span>
              <span>
                <p className={styles.cardMeta}>
                  Niveau {item.level.code.replace('L', '')} ·{' '}
                  {item.level.lessonCount} leçons · {item.level.durationMin} min
                </p>
                <p className={styles.levelTitle}>{item.level.title}</p>
                <p className={styles.cardMeta}>
                  {item.status === 'not_started'
                    ? 'Ouvert à tout moment, aucun prérequis imposé'
                    : `${item.completedCount} leçons sur ${item.level.lessonCount} · ${item.percent} %`}
                </p>
              </span>
              <span className={styles.stack} style={{ alignItems: 'flex-end' }}>
                {statusBadge(item.status)}
                <span className={styles.cardMeta}>{item.ctaLabel}</span>
              </span>
            </button>
          ))}
        </div>

        <aside className={styles.stack}>
          {resume ? (
            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Reprendre</h2>
              <p className={styles.cardMeta}>{resume.label}</p>
              <h3 style={{ margin: 0, fontSize: 18 }}>{resume.lesson.title}</h3>
              <p className={styles.cardMeta}>
                Lecture · {resume.readingProgress} %
              </p>
              <div
                className={styles.progress}
                role="progressbar"
                aria-valuenow={resume.readingProgress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={styles.progressBar}
                  style={{ width: `${resume.readingProgress}%` }}
                />
              </div>
              <div className={styles.actions}>
                <Button
                  onClick={() =>
                    navigate(`/academy/lessons/${resume.lesson.id}`)
                  }
                >
                  Reprendre la leçon
                </Button>
              </div>
            </article>
          ) : null}

          <article className={styles.card}>
            <h2 className={styles.cardTitle}>Ton avancée</h2>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 600 }}>
              {completedCount} leçons étudiées
            </p>
            <p className={styles.cardMeta}>
              sur {TOTAL_LESSON_COUNT} · à ton rythme, sans échéance
            </p>
          </article>

          <article className={styles.card}>
            <h2 className={styles.cardTitle}>Exercice pratique</h2>
            <p className={styles.cardMeta}>{practicalExercise.title}</p>
            <div className={styles.actions}>
              <Button
                variant="secondary"
                onClick={() =>
                  navigate(`/academy/exercises/${practicalExercise.id}`)
                }
              >
                Faire l&apos;exercice
              </Button>
            </div>
          </article>

          <article className={styles.card}>
            <h2 className={styles.cardTitle}>Glossaire</h2>
            <p className={styles.cardMeta}>
              Un mot inconnu ? Chaque terme de l’outil y est expliqué simplement.
            </p>
            <div className={styles.actions}>
              <Button variant="ghost" onClick={() => navigate('/glossary')}>
                Ouvrir le glossaire
              </Button>
            </div>
          </article>
        </aside>
      </div>

      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement.
      </p>
    </div>
  )
}

function LevelLessonRow({
  lessonId,
  title,
  order,
  durationMin,
}: {
  lessonId: string
  title: string
  order: number
  durationMin: number
}) {
  const navigate = useNavigate()
  const { state } = useAcademy()
  const progress = state.lessons[lessonId]
  const status = progress?.status ?? 'not_started'

  return (
    <a
      className={styles.lessonLink}
      href={`/academy/lessons/${lessonId}`}
      onClick={(event) => {
        event.preventDefault()
        navigate(`/academy/lessons/${lessonId}`)
      }}
    >
      <span>
        <p className={styles.cardMeta}>
          Leçon {order} · {durationMin} min
        </p>
        <p className={styles.levelTitle}>{title}</p>
      </span>
      {statusBadge(status)}
    </a>
  )
}
