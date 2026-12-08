import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button, GlossaryTerm } from '../../components/ui'
import { useAcademy } from '../../lib/academy/AcademyContext'
import {
  getGlossaryEntry,
  getLesson,
  getLevel,
  getPreviousLessonId,
} from '../../mocks/academy'
import styles from './academy.module.css'

export function LessonPage() {
  const { lessonId = '' } = useParams()
  const navigate = useNavigate()
  const { state, markReadingProgress, completeLesson } = useAcademy()
  const lesson = getLesson(lessonId)
  const level = lesson ? getLevel(lesson.levelId) : undefined
  const progress = state.lessons[lessonId]
  const previousId = lesson ? getPreviousLessonId(lesson) : undefined

  useEffect(() => {
    if (!lesson) {
      return
    }
    const current = progress?.readingProgress ?? 0
    if (current < 60) {
      markReadingProgress(lesson.id, 60)
    } else {
      markReadingProgress(lesson.id, current)
    }
    // Intentionally only on lesson enter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId])

  if (!lesson || !level) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Leçon introuvable</h1>
        <Button variant="secondary" onClick={() => navigate('/academy')}>
          Retour à l&apos;académie
        </Button>
      </div>
    )
  }

  const reading = progress?.readingProgress ?? 60
  const toc = lesson.sections
    .filter((section) => 'title' in section && section.title)
    .map((section) => ({
      id: section.id,
      title: 'title' in section ? section.title! : section.id,
    }))

  function goQuizOrComplete() {
    if (lesson!.quiz.length > 0) {
      navigate(`/academy/lessons/${lesson!.id}/quiz`)
      return
    }
    completeLesson(lesson!.id)
    if (lesson!.nextLessonId) {
      navigate(`/academy/lessons/${lesson!.nextLessonId}`)
      return
    }
    navigate(`/academy/levels/${lesson!.levelId}`)
  }

  return (
    <div className={styles.page}>
      <p className={styles.crumb}>
        <Link to="/academy">Académie</Link>
        <span>·</span>
        <Link to={`/academy/levels/${level.id}`}>
          {level.code} · {level.title}
        </Link>
        <span>·</span>
        <span>
          Leçon {lesson.order} sur {level.lessonCount}
        </span>
        <span>·</span>
        <span>Lecture : {reading} %</span>
        <span>·</span>
        <span>{lesson.durationMin} min de lecture</span>
      </p>

      <div className={styles.lessonLayout}>
        <article>
          <h1 className={styles.lessonTitle}>{lesson.title}</h1>

          {lesson.sections.map((section) => {
            if (section.type === 'paragraph') {
              const entry = section.glossaryTermId
                ? getGlossaryEntry(section.glossaryTermId)
                : undefined
              return (
                <section key={section.id} id={section.id}>
                  {section.title ? (
                    <h2 className={styles.sectionTitle}>{section.title}</h2>
                  ) : null}
                  <p className={styles.body}>{section.body}</p>
                  {entry ? (
                    <p className={styles.cardMeta} style={{ marginTop: 8 }}>
                      <GlossaryTerm
                        term={entry.term}
                        definition={entry.definition}
                        href={`/glossary#${entry.id}`}
                      />
                      {' · '}
                      <Link to={`/glossary#${entry.id}`}>
                        Ouvrir le glossaire
                      </Link>
                    </p>
                  ) : null}
                </section>
              )
            }

            if (section.type === 'split') {
              return (
                <section key={section.id} id={section.id}>
                  <h2 className={styles.sectionTitle}>{section.title}</h2>
                  <div className={styles.split}>
                    {section.items.map((item) => (
                      <div key={item.title} className={styles.splitItem}>
                        <h3>{item.title}</h3>
                        <p>{item.body}</p>
                      </div>
                    ))}
                  </div>
                  {section.footer ? (
                    <p className={styles.cardMeta} style={{ marginTop: 12 }}>
                      {section.footer}
                    </p>
                  ) : null}
                </section>
              )
            }

            if (section.type === 'callout') {
              return (
                <section key={section.id} id={section.id}>
                  <div className={styles.callout}>
                    <div className={styles.calloutHeader}>
                      <h2
                        className={styles.sectionTitle}
                        style={{ margin: 0 }}
                      >
                        {section.title}
                      </h2>
                      {section.tag ? (
                        <span className={styles.tag}>{section.tag}</span>
                      ) : null}
                    </div>
                    <p className={styles.body}>{section.body}</p>
                    {section.formula ? (
                      <p className={styles.formula}>{section.formula}</p>
                    ) : null}
                  </div>
                </section>
              )
            }

            return (
              <section key={section.id} id={section.id}>
                <h2 className={styles.sectionTitle}>{section.title}</h2>
                <ul className={styles.takeaways}>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )
          })}

          <div className={styles.footerNav}>
            {previousId ? (
              <Button
                variant="ghost"
                onClick={() => navigate(`/academy/lessons/${previousId}`)}
              >
                Leçon précédente
              </Button>
            ) : (
              <span />
            )}
            <Button onClick={goQuizOrComplete}>
              {lesson.quiz.length > 0
                ? 'Passer au quiz'
                : 'Marquer comme lue'}
            </Button>
          </div>
        </article>

        <aside className={styles.toc} aria-label="Sommaire">
          <p className={styles.levelTitle}>Sommaire</p>
          {toc.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.title}
            </a>
          ))}
          <p className={styles.cardMeta} style={{ marginTop: 12 }}>
            Niveau {level.code}
            <br />
            {lesson.order} sur {level.lessonCount}
          </p>
        </aside>
      </div>

      <p className={styles.disclaimer}>
        Outil éducatif. Ne constitue pas un conseil en investissement.
      </p>
    </div>
  )
}
