import { useEffect, useRef } from 'react'
import styles from './shell.module.css'

type CommandPaletteProps = {
  isOpen: boolean
  onClose: () => void
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }
    inputRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) {
    return null
  }

  return (
    <div
      className={styles.paletteBackdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className={styles.palette}
        role="dialog"
        aria-modal="true"
        aria-label="Recherche globale"
      >
        <div className={styles.paletteHeader}>
          <label className="sr-only" htmlFor="command-palette-input">
            Rechercher
          </label>
          <input
            id="command-palette-input"
            ref={inputRef}
            className={styles.paletteInput}
            placeholder="Rechercher une société, un terme, une leçon"
          />
        </div>
        <div className={styles.paletteBody}>
          La recherche globale sera branchée plus tard. Essaie Vue
          d&apos;ensemble, Marché ou Académie via la navigation.
        </div>
        <div className={styles.paletteFooter}>
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> naviguer
          </span>
          <span>
            <kbd>Esc</kbd> fermer
          </span>
        </div>
      </div>
    </div>
  )
}
