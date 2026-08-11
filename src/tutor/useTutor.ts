import { useEffect, useMemo, useState } from 'react'
import { LAB_MODULES, modulesForLevel, PLAYABLE_MODULES, type ExamLevel, type LabModuleId } from '../lab/labStore'
import type { AttemptResult } from '../lab/labStore'
import { useProgress } from '../progress'
import {
  aiExplainAttempt,
  aiRecommendNext,
  fetchAiStatus,
  toRecommendation,
  type AiStatus,
} from './apiClient'
import { getAiEnabled } from './aiConfig'
import { getTutorAdapter } from './ruleTutor'
import type { TutorFeedback, TutorRecommendation } from './types'

/**
 * Coach layer with optional live AI (Vercel /api/tutor/*).
 * Falls back to ruleTutor when AI is off, unconfigured, or request fails.
 */
export function useTutor(lastResult?: AttemptResult | null) {
  const { progress, examLevel, level } = useProgress()
  const [aiEnabled, setAiEnabledState] = useState(getAiEnabled)
  const [status, setStatus] = useState<AiStatus | null>(null)
  const [recommendation, setRecommendation] = useState<TutorRecommendation | null>(null)
  const [feedback, setFeedback] = useState<TutorFeedback | null>(null)
  const [loadingRecommend, setLoadingRecommend] = useState(false)
  const [loadingFeedback, setLoadingFeedback] = useState(false)
  const [aiSource, setAiSource] = useState<'rules' | 'llm'>('rules')

  const playableForLevel: LabModuleId[] = useMemo(() => {
    if (!examLevel) return PLAYABLE_MODULES
    return modulesForLevel(examLevel as ExamLevel)
      .filter((m) => m.status === 'ready')
      .map((m) => m.id)
      .filter((id) => PLAYABLE_MODULES.includes(id))
  }, [examLevel])

  useEffect(() => {
    const onToggle = () => setAiEnabledState(getAiEnabled())
    window.addEventListener('chemlab-ai-toggle', onToggle)
    return () => window.removeEventListener('chemlab-ai-toggle', onToggle)
  }, [])

  useEffect(() => {
    void fetchAiStatus().then(setStatus)
  }, [])

  // Recommendation
  useEffect(() => {
    const ruleRec = getTutorAdapter().recommendNext(progress, playableForLevel)
    setRecommendation(ruleRec)

    if (!aiEnabled || !status?.configured || playableForLevel.length === 0) {
      setAiSource('rules')
      return
    }

    let cancelled = false
    setLoadingRecommend(true)
    const playable = playableForLevel.map((id) => {
      const mp = progress.moduleProgress[id]
      const title = LAB_MODULES.find((m) => m.id === id)?.title ?? id
      return {
        id,
        title,
        attempts: mp?.attempts ?? 0,
        correct: mp?.correct ?? 0,
      }
    })

    void aiRecommendNext({ progress, playable, level })
      .then((r) => {
        if (cancelled) return
        const title = (LAB_MODULES.find((m) => m.id === r.moduleId)?.title ?? r.moduleId).toLowerCase()
        setRecommendation(toRecommendation(r.moduleId, r.reason, title))
        setAiSource('llm')
      })
      .catch(() => {
        if (!cancelled) setAiSource('rules')
      })
      .finally(() => {
        if (!cancelled) setLoadingRecommend(false)
      })

    return () => {
      cancelled = true
    }
  }, [progress, playableForLevel, level, aiEnabled, status?.configured])

  // Attempt feedback
  useEffect(() => {
    if (!lastResult) {
      setFeedback(null)
      return
    }

    const ruleFb = getTutorAdapter().explainAttempt(progress, lastResult, level)
    setFeedback(ruleFb)

    if (!aiEnabled || !status?.configured) return

    let cancelled = false
    setLoadingFeedback(true)
    void aiExplainAttempt({ progress, result: lastResult, level })
      .then((fb) => {
        if (!cancelled) {
          setFeedback(fb)
          setAiSource('llm')
        }
      })
      .catch(() => {
        /* keep rules */
      })
      .finally(() => {
        if (!cancelled) setLoadingFeedback(false)
      })

    return () => {
      cancelled = true
    }
  }, [progress, lastResult, level, aiEnabled, status?.configured])

  return {
    recommendation,
    feedback,
    loadingRecommend,
    loadingFeedback,
    aiEnabled,
    aiConfigured: Boolean(status?.configured),
    aiSource,
    aiModel: status?.model ?? null,
  }
}
