import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  buildLevelProgress,
  buildResume,
  countCompleted,
  createSeedProgress,
  markLessonCompleted,
  markReading,
  recordQuizAttempt,
  type LevelProgressView,
  type ResumeView,
} from './compute'
import { loadAcademyProgress, saveAcademyProgress } from './storage'
import type { AcademyProgressState } from './types'

type AcademyContextValue = {
  state: AcademyProgressState
  levels: LevelProgressView[]
  resume: ResumeView
  completedCount: number
  markReadingProgress: (lessonId: string, progress: number) => void
  completeLesson: (lessonId: string) => void
  submitQuiz: (
    lessonId: string,
    scorePercent: number,
    passed: boolean,
  ) => void
  resetProgress: () => void
}

const AcademyContext = createContext<AcademyContextValue | null>(null)

export function AcademyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AcademyProgressState>(
    () => loadAcademyProgress() ?? createSeedProgress(),
  )

  const persist = useCallback((next: AcademyProgressState) => {
    setState(next)
    saveAcademyProgress(next)
  }, [])

  const markReadingProgress = useCallback(
    (lessonId: string, progress: number) => {
      persist(markReading(state, lessonId, progress))
    },
    [state, persist],
  )

  const completeLesson = useCallback(
    (lessonId: string) => {
      persist(markLessonCompleted(state, lessonId))
    },
    [state, persist],
  )

  const submitQuiz = useCallback(
    (lessonId: string, scorePercent: number, passed: boolean) => {
      persist(recordQuizAttempt(state, lessonId, scorePercent, passed))
    },
    [state, persist],
  )

  const resetProgress = useCallback(() => {
    persist(createSeedProgress())
  }, [persist])

  const levels = useMemo(() => buildLevelProgress(state), [state])
  const resume = useMemo(() => buildResume(state), [state])
  const completedCount = useMemo(() => countCompleted(state), [state])

  const value = useMemo(
    () => ({
      state,
      levels,
      resume,
      completedCount,
      markReadingProgress,
      completeLesson,
      submitQuiz,
      resetProgress,
    }),
    [
      state,
      levels,
      resume,
      completedCount,
      markReadingProgress,
      completeLesson,
      submitQuiz,
      resetProgress,
    ],
  )

  return (
    <AcademyContext.Provider value={value}>{children}</AcademyContext.Provider>
  )
}

export function useAcademy() {
  const ctx = useContext(AcademyContext)
  if (!ctx) {
    throw new Error('useAcademy must be used within AcademyProvider')
  }
  return ctx
}
