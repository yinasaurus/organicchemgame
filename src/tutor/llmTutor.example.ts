/**
 * Example LLM tutor adapter (not wired by default).
 *
 * To enable later:
 * 1. Add an API route / edge function that takes { progress, result, level }
 * 2. Prompt must include the CORRECT expected answer from `result` — never invent chemistry
 * 3. Call setTutorAdapter(createLlmTutor({ endpoint: '...' }))
 *
 * Keep ruleTutorAdapter as fallback if the network fails.
 */
import type { TutorAdapter } from './types'
import { ruleTutorAdapter } from './ruleTutor'

type LlmTutorOptions = {
  endpoint: string
  /** Bearer token or leave empty if cookie/session auth */
  getAuthHeader?: () => string | undefined
}

export function createLlmTutor(opts: LlmTutorOptions): TutorAdapter {
  return {
    recommendNext(progress, playableIds) {
      // Sync path: keep rules for instant menu recommendations
      return ruleTutorAdapter.recommendNext(progress, playableIds)
    },
    explainAttempt(progress, result, level) {
      // Sync fallback — real LLM should be async; expose useTutorAsync later
      // Placeholder: still safe rule feedback until you add fetch()
      void opts
      return ruleTutorAdapter.explainAttempt(progress, result, level)
    },
  }
}
