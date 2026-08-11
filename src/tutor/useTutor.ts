import { useMemo } from 'react'
import { modulesForLevel, PLAYABLE_MODULES, type ExamLevel, type LabModuleId } from '../lab/labStore'
import type { AttemptResult } from '../lab/labStore'
import { useProgress } from '../progress'
import { getTutorAdapter } from './ruleTutor'
import type { TutorFeedback, TutorRecommendation } from './types'

/**
 * Coach layer — reads progress, never writes localStorage itself.
 * Swap the adapter for an LLM without changing menu/results UI.
 */
export function useTutor(lastResult?: AttemptResult | null) {
  const { progress, examLevel, level } = useProgress()

  const playableForLevel: LabModuleId[] = useMemo(() => {
    if (!examLevel) return PLAYABLE_MODULES
    return modulesForLevel(examLevel as ExamLevel)
      .filter((m) => m.status === 'ready')
      .map((m) => m.id)
      .filter((id) => PLAYABLE_MODULES.includes(id))
  }, [examLevel])

  const recommendation: TutorRecommendation | null = useMemo(
    () => getTutorAdapter().recommendNext(progress, playableForLevel),
    [progress, playableForLevel],
  )

  const feedback: TutorFeedback | null = useMemo(() => {
    if (!lastResult) return null
    return getTutorAdapter().explainAttempt(progress, lastResult, level)
  }, [progress, lastResult, level])

  return { recommendation, feedback }
}
