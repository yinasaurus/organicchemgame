/**
 * Tutor / coach layer (AI-ready).
 *
 * Today: ruleTutorAdapter (no API).
 * Later: implement TutorAdapter with an LLM and call setTutorAdapter(...).
 */
export type { TutorAdapter, TutorFeedback, TutorRecommendation } from './types'
export { getTutorAdapter, setTutorAdapter, ruleTutorAdapter } from './ruleTutor'
export { useTutor } from './useTutor'
