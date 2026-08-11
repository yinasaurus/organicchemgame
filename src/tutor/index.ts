export type {
  TutorAdapter,
  TutorFeedback,
  TutorRecommendation,
} from './types'
export { getTutorAdapter, setTutorAdapter, ruleTutorAdapter } from './ruleTutor'
export { useTutor } from './useTutor'
export { getAiEnabled, setAiEnabled } from './aiConfig'
export {
  fetchAiStatus,
  aiCoachObservation,
  aiScorePlan,
  aiOrganicHint,
  type PlanAiResult,
  type AiStatus,
} from './apiClient'
