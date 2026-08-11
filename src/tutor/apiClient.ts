import type { AttemptResult, LabModuleId } from '../lab/labStore'
import type { ProgressLevel, StudentProgress } from '../progress'
import type { TutorFeedback, TutorRecommendation } from './types'
import { getAiEnabled } from './aiConfig'

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = (await res.json()) as T & { error?: string; fallback?: boolean }
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`)
  }
  return data
}

export type AiStatus = {
  configured: boolean
  model: string | null
  features: string[]
}

export async function fetchAiStatus(): Promise<AiStatus> {
  try {
    const res = await fetch('/api/tutor/status')
    if (!res.ok) return { configured: false, model: null, features: [] }
    return (await res.json()) as AiStatus
  } catch {
    return { configured: false, model: null, features: [] }
  }
}

export async function aiExplainAttempt(input: {
  progress: StudentProgress
  result: AttemptResult
  level: ProgressLevel | null
}): Promise<TutorFeedback> {
  if (!getAiEnabled()) throw new Error('AI disabled')
  return postJson('/api/tutor/explain', {
    level: input.level,
    moduleId: input.result.moduleId,
    moduleTitle: input.result.moduleTitle,
    correct: input.result.correct,
    studentSummary: input.result.studentSummary,
    expectedSummary: input.result.expectedSummary,
    tip: input.result.tip,
    details: input.result.details,
  })
}

export async function aiRecommendNext(input: {
  progress: StudentProgress
  playable: Array<{ id: LabModuleId; title: string; attempts: number; correct: number }>
  level: ProgressLevel | null
}): Promise<{ moduleId: string; reason: string }> {
  if (!getAiEnabled()) throw new Error('AI disabled')
  const recentMistakes = Object.entries(input.progress.moduleProgress).flatMap(([moduleId, mp]) =>
    mp.mistakeLog.slice(-3).map((m) => ({
      moduleId,
      questionId: m.questionId,
      correctAnswer: m.correctAnswer,
    })),
  )
  return postJson('/api/tutor/recommend', {
    level: input.level,
    playable: input.playable,
    recentMistakes,
  })
}

export async function aiCoachObservation(input: {
  level: ProgressLevel | null
  studentObservation: string
  context?: string
}): Promise<{ rewritten: string; score: number; tips: string[] }> {
  if (!getAiEnabled()) throw new Error('AI disabled')
  return postJson('/api/tutor/observation', input)
}

export type PlanAiResult = {
  score: number
  band: 'weak' | 'developing' | 'secure' | 'excellent'
  covered: string[]
  missing: string[]
  feedback: string
  improvedOutline: string[]
}

export async function aiScorePlan(input: {
  level: ProgressLevel | null
  problemTitle: string
  problemBrief: string
  modelAnswerPoints: string[]
  studentPlan: string
}): Promise<PlanAiResult> {
  if (!getAiEnabled()) throw new Error('AI disabled')
  return postJson('/api/tutor/plan', input)
}

export async function aiOrganicHint(input: {
  level?: string | null
  startCompound: string
  targetCompound: string
  currentCompound: string
  triedReagent: string
  wrongMessage: string
  topic?: string
}): Promise<{ hint: string; concept: string }> {
  if (!getAiEnabled()) throw new Error('AI disabled')
  return postJson('/api/tutor/organic-hint', input)
}

export function toRecommendation(
  moduleId: string,
  reason: string,
  title: string,
): TutorRecommendation {
  return {
    moduleId: moduleId as LabModuleId,
    title,
    reason,
    priority: 100,
  }
}
