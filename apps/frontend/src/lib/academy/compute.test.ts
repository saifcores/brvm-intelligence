import { describe, expect, it } from 'vitest'
import {
  buildLevelProgress,
  buildResume,
  checkExerciseAnswer,
  countCompleted,
  createSeedProgress,
  markLessonCompleted,
  recordQuizAttempt,
} from './compute'

describe('academy compute', () => {
  it('seeds L1 complete and L2 mid-lesson', () => {
    const state = createSeedProgress()
    expect(countCompleted(state)).toBe(9)
    expect(state.lastLessonId).toBe('l2-4')
    expect(state.lessons['l2-4']?.readingProgress).toBe(60)

    const levels = buildLevelProgress(state)
    expect(levels[0]?.status).toBe('completed')
    expect(levels[1]?.status).toBe('in_progress')
    expect(levels[1]?.percent).toBe(43)

    const resume = buildResume(state)
    expect(resume?.lesson.id).toBe('l2-4')
    expect(resume?.label).toContain('L2')
  })

  it('marks lesson completed after a passed quiz', () => {
    const seeded = createSeedProgress()
    const next = recordQuizAttempt(seeded, 'l2-4', 100, true)
    expect(next.lessons['l2-4']?.status).toBe('completed')
    expect(countCompleted(next)).toBe(10)
  })

  it('keeps lesson open after a failed quiz', () => {
    const seeded = createSeedProgress()
    const next = recordQuizAttempt(seeded, 'l2-4', 33, false)
    expect(next.lessons['l2-4']?.status).toBe('in_progress')
    expect(next.lessons['l2-4']?.quizAttempts).toBe(1)
  })

  it('completes a stub lesson without quiz', () => {
    const seeded = createSeedProgress()
    const next = markLessonCompleted(seeded, 'l3-1')
    expect(next.lessons['l3-1']?.status).toBe('completed')
  })

  it('validates the Sonatel PER exercise', () => {
    expect(
      checkExerciseAnswer('9,42', '2025', 9.42, '2025', 0.05),
    ).toEqual({ ok: true })
    expect(
      checkExerciseAnswer('12', '2025', 9.42, '2025', 0.05).ok,
    ).toBe(false)
    expect(
      checkExerciseAnswer('9,42', '2024', 9.42, '2025', 0.05).ok,
    ).toBe(false)
  })
})
