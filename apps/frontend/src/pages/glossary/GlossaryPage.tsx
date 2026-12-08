import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TextField } from '../../components/ui'
import { glossaryEntries } from '../../mocks/academy'
import styles from './glossary.module.css'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export function GlossaryPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) {
      return glossaryEntries
    }
    return glossaryEntries.filter(
      (entry) =>
        entry.term.toLowerCase().includes(normalized) ||
        entry.definition.toLowerCase().includes(normalized),
    )
  }, [query])

  const grouped = useMemo(() => {
    const map = new Map<string, typeof glossaryEntries>()
    for (const entry of filtered) {
      const list = map.get(entry.letter) ?? []
      list.push(entry)
      map.set(entry.letter, list)
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [filtered])

  const available = new Set(glossaryEntries.map((entry) => entry.letter))

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Glossaire</h1>
          <p className={styles.subtitle}>
            Chaque terme souligné en pointillé dans l&apos;outil renvoie ici.
          </p>
        </div>
      </header>

      <TextField
        label="Rechercher un terme"
        name="glossary-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Dividende, PER, BOC…"
      />

      <nav className={styles.letters} aria-label="Lettres">
        {LETTERS.map((letter) => {
          const enabled = available.has(letter)
          return (
            <button
              key={letter}
              type="button"
              className={styles.letter}
              disabled={!enabled}
              onClick={() => {
                const el = document.getElementById(`letter-${letter}`)
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              {letter}
            </button>
          )
        })}
      </nav>

      <div className={styles.groups}>
        {grouped.map(([letter, entries]) => (
          <section key={letter} id={`letter-${letter}`} className={styles.group}>
            <h2 className={styles.letterHeading}>{letter}</h2>
            <ul className={styles.list}>
              {entries.map((entry) => (
                <li key={entry.id} id={entry.id} className={styles.item}>
                  <h3 className={styles.term}>{entry.term}</h3>
                  <p className={styles.definition}>{entry.definition}</p>
                  {entry.lessonId ? (
                    <button
                      type="button"
                      className={styles.lessonLink}
                      onClick={() =>
                        navigate(`/academy/lessons/${entry.lessonId}`)
                      }
                    >
                      {entry.lessonLabel}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
        {grouped.length === 0 ? (
          <p className={styles.definition}>Aucun terme ne correspond.</p>
        ) : null}
      </div>

      <p className={styles.footer}>
        <Link to="/academy">Retour à l&apos;académie</Link>
      </p>
    </div>
  )
}
