import type { LabModuleId } from '../lab/labStore'
import type { AttemptResult } from '../lab/labStore'
import type { ProgressLevel, StudentProgress } from '../progress'

export type TutorRecommendation = {
  moduleId: LabModuleId
  title: string
  reason: string
  priority: number
}

export type TutorFeedback = {
  /** Short sticky-note line */
  sticky: string
  /** Longer coach paragraph */
  coachNote: string
  /** Optional follow-up drill tip */
  drill?: string
}

/**
 * Tutor adapter — rule engine today, LLM later.
 * Game logic never calls a model directly; only through this interface.
 */
export interface TutorAdapter {
  recommendNext(progress: StudentProgress, playableIds: LabModuleId[]): TutorRecommendation | null
  explainAttempt(
    progress: StudentProgress,
    result: AttemptResult,
    level: ProgressLevel | null,
  ): TutorFeedback
}

export type TutorExplainInput = {
  progress: StudentProgress
  result: AttemptResult
  level: ProgressLevel | null
}
