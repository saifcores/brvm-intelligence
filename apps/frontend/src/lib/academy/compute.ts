import {
  academyLessons,
  academyLevels,
  getLesson,
  getLevel,
  type AcademyLesson,
  type AcademyLevel,
  type LessonStatus,
} from '../../mocks/academy'
import type { AcademyProgressState, LessonProgress } from './types'

export type LevelProgressView = {
  level: AcademyLevel
  completedCount: number
  percent: number
  status: LessonStatus
  ctaLabel: string
}

export type ResumeView = {
  lesson: AcademyLesson
  level: AcademyLevel
  readingProgress: number
  label: string
} | null

function emptyLessonProgress(): LessonProgress {
  return {
    status: 'not_started',
    readingProgress: 0,
    quizAttempts: 0,
  }
}

/** Seed matches the L5 design: L1 done, L2 mid-lesson 4. */
export function createSeedProgress(): AcademyProgressState {
  const lessons: Record<string, LessonProgress> = {}
  const now = '2026-12-04T10:00:00.000Z'

  for (const lesson of academyLessons) {
    if (lesson.levelId === 'l1') {
      lessons[lesson.id] = {
        status: 'completed',
        readingProgress: 100,
        lastVisitedAt: now,
        quizBestScore: 100,
        quizAttempts: 1,
      }
      continue
    }
    if (lesson.levelId === 'l2' && lesson.order <= 3) {
      lessons[lesson.id] = {
        status: 'completed',
        readingProgress: 100,
        lastVisitedAt: now,
        quizBestScore: 100,
        quizAttempts: 1,
      }
      continue
    }
    if (lesson.id === 'l2-4') {
      lessons[lesson.id] = {
        status: 'in_progress',
        readingProgress: 60,
        lastVisitedAt: now,
        quizAttempts: 0,
      }
      continue
    }
    lessons[lesson.id] = emptyLessonProgress()
  }

  return {
    lessons,
    lastLessonId: 'l2-4',
    updatedAt: now,
  }
}

export function getLessonProgress(
  state: AcademyProgressState,
  lessonId: string,
): LessonProgress {
  return state.lessons[lessonId] ?? emptyLessonProgress()
}

export function countCompleted(state: AcademyProgressState): number {
  return Object.values(state.lessons).filter(
    (lesson) => lesson.status === 'completed',
  ).length
}

export function buildLevelProgress(
  state: AcademyProgressState,
): LevelProgressView[] {
  return academyLevels.map((level) => {
    const completedCount = level.lessonIds.filter(
      (id) => getLessonProgress(state, id).status === 'completed',
    ).length
    const inProgress = level.lessonIds.some(
      (id) => getLessonProgress(state, id).status === 'in_progress',
    )
    const percent =
      level.lessonIds.length === 0
        ? 0
        : Math.round((completedCount / level.lessonIds.length) * 100)

    let status: LessonStatus = 'not_started'
    if (completedCount === level.lessonIds.length) {
      status = 'completed'
    } else if (completedCount > 0 || inProgress) {
      status = 'in_progress'
    }

    const ctaLabel =
      status === 'completed'
        ? 'Revoir le niveau'
        : status === 'in_progress'
          ? 'Continuer le niveau'
          : 'Ouvrir le niveau'

    return { level, completedCount, percent, status, ctaLabel }
  })
}

export function buildResume(state: AcademyProgressState): ResumeView {
  const lessonId = state.lastLessonId
  if (!lessonId) {
    return null
  }
  const lesson = getLesson(lessonId)
  const progress = getLessonProgress(state, lessonId)
  if (!lesson || progress.status === 'completed') {
    const next = academyLessons.find(
      (item) => getLessonProgress(state, item.id).status !== 'completed',
    )
    if (!next) {
      return null
    }
    const level = getLevel(next.levelId)
    if (!level) {
      return null
    }
    return {
      lesson: next,
      level,
      readingProgress: getLessonProgress(state, next.id).readingProgress,
      label: `${level.code} · Leçon ${next.order} sur ${level.lessonCount}`,
    }
  }
  const level = getLevel(lesson.levelId)
  if (!level) {
    return null
  }
  return {
    lesson,
    level,
    readingProgress: progress.readingProgress,
    label: `${level.code} · Leçon ${lesson.order} sur ${level.lessonCount}`,
  }
}

export function markReading(
  state: AcademyProgressState,
  lessonId: string,
  readingProgress: number,
): AcademyProgressState {
  const current = getLessonProgress(state, lessonId)
  if (current.status === 'completed') {
    return {
      ...state,
      lastLessonId: lessonId,
      updatedAt: new Date().toISOString(),
    }
  }
  const clamped = Math.max(0, Math.min(100, Math.round(readingProgress)))
  return {
    ...state,
    lastLessonId: lessonId,
    updatedAt: new Date().toISOString(),
    lessons: {
      ...state.lessons,
      [lessonId]: {
        ...current,
        status: 'in_progress',
        readingProgress: Math.max(current.readingProgress, clamped),
        lastVisitedAt: new Date().toISOString(),
      },
    },
  }
}

export function markLessonCompleted(
  state: AcademyProgressState,
  lessonId: string,
  quizScore?: number,
): AcademyProgressState {
  const current = getLessonProgress(state, lessonId)
  return {
    ...state,
    lastLessonId: lessonId,
    updatedAt: new Date().toISOString(),
    lessons: {
      ...state.lessons,
      [lessonId]: {
        ...current,
        status: 'completed',
        readingProgress: 100,
        lastVisitedAt: new Date().toISOString(),
        quizAttempts: current.quizAttempts + (quizScore === undefined ? 0 : 1),
        quizBestScore:
          quizScore === undefined
            ? current.quizBestScore
            : Math.max(current.quizBestScore ?? 0, quizScore),
      },
    },
  }
}

export function recordQuizAttempt(
  state: AcademyProgressState,
  lessonId: string,
  scorePercent: number,
  passed: boolean,
): AcademyProgressState {
  if (passed) {
    return markLessonCompleted(state, lessonId, scorePercent)
  }
  const current = getLessonProgress(state, lessonId)
  return {
    ...state,
    lastLessonId: lessonId,
    updatedAt: new Date().toISOString(),
    lessons: {
      ...state.lessons,
      [lessonId]: {
        ...current,
        status: current.status === 'completed' ? 'completed' : 'in_progress',
        readingProgress: Math.max(current.readingProgress, 80),
        lastVisitedAt: new Date().toISOString(),
        quizAttempts: current.quizAttempts + 1,
        quizBestScore: Math.max(current.quizBestScore ?? 0, scorePercent),
      },
    },
  }
}

export function parsePerInput(raw: string): number | null {
  const normalized = raw.trim().replace(/\s/g, '').replace(',', '.').replace('×', '')
  if (!normalized) {
    return null
  }
  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}

export function checkExerciseAnswer(
  perInput: string,
  periodInput: string,
  expectedPer: number,
  expectedPeriod: string,
  tolerance: number,
): { ok: true } | { ok: false; error: string } {
  const per = parsePerInput(perInput)
  if (per === null) {
    return { ok: false, error: 'Saisis le PER trouvé sur la fiche.' }
  }
  if (Math.abs(per - expectedPer) > tolerance) {
    return {
      ok: false,
      error: `Le PER attendu est proche de ${expectedPer.toFixed(2).replace('.', ',')}× pour l’exercice ${expectedPeriod}.`,
    }
  }
  const period = periodInput.trim()
  if (period !== expectedPeriod) {
    return {
      ok: false,
      error: `La période affichée sur la fiche est ${expectedPeriod}.`,
    }
  }
  return { ok: true }
}
