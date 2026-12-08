export type LessonProgress = {
  status: 'not_started' | 'in_progress' | 'completed'
  readingProgress: number
  lastVisitedAt?: string
  quizBestScore?: number
  quizAttempts: number
}

export type AcademyProgressState = {
  lessons: Record<string, LessonProgress>
  lastLessonId: string | null
  updatedAt: string
}
