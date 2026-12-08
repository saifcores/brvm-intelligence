import type { InputHTMLAttributes } from 'react'
import styles from './ui.module.css'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  error?: string
}

export function TextField({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: TextFieldProps) {
  const inputId = id ?? props.name
  const describedBy = error
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined

  return (
    <label className={styles.field} htmlFor={inputId}>
      <span className={styles.fieldLabel}>{label}</span>
      <input
        id={inputId}
        className={[styles.input, error && styles.inputError, className]
          .filter(Boolean)
          .join(' ')}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        {...props}
      />
      {error ? (
        <span id={`${inputId}-error`} className={styles.fieldError}>
          {error}
        </span>
      ) : hint ? (
        <span id={`${inputId}-hint`} className={styles.fieldHint}>
          {hint}
        </span>
      ) : null}
    </label>
  )
}
