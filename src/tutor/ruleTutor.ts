import { LAB_MODULES, PLAYABLE_MODULES, type LabModuleId } from '../lab/labStore'
import type { StudentProgress } from '../progress'
import type { TutorAdapter, TutorFeedback, TutorRecommendation } from './types'

const MODULE_TITLES: Record<string, string> = Object.fromEntries(
  LAB_MODULES.map((m) => [m.id, m.title]),
)

/** Topic-specific coaching keyed by mistake label fragments */
const MISTAKE_COACH: Array<{ match: RegExp; tip: string; drill: string }> = [
  {
    match: /endpoint|pale pink|phenolphthalein/i,
    tip: 'Endpoint = first lasting pale pink after swirling — not deep purple.',
    drill: 'Reset the titration and go dropwise once you see the first flash of pink.',
  },
  {
    match: /titre|volume|overshoot|near-end/i,
    tip: 'Near the end, open the tap only a hair — wide streams blow past the endpoint.',
    drill: 'Aim to land within ~0.5 cm³ of the target titre.',
  },
  {
    match: /NaOH|concentration|\[NaOH\]|c₁V₁/i,
    tip: 'For 1:1 acid–base, c₁V₁ = c₂V₂. Keep units in cm³ or convert both to dm³.',
    drill: 'Recalculate [NaOH] from your recorded titre and check 2–3 s.f.',
  },
  {
    match: /cation|Cu|Fe|Al|Zn|Ca|NH₄|Identity|Your ID/i,
    tip: 'SEAB cares about colour AND whether the ppt dissolves in excess.',
    drill: 'Re-run with NaOH few → excess, then NH₃ few → excess, and write both lines.',
  },
  {
    match: /excess|ppt|precipitate|soluble|insoluble/i,
    tip: 'Classic discriminator: Al³⁺ dissolves in excess NaOH but not excess NH₃; Zn²⁺ dissolves in both.',
    drill: 'Log observations in SEAB style: “white ppt, soluble in excess NaOH”.',
  },
  {
    match: /gas|splint|limewater|litmus|H₂|O₂|CO₂|NH₃|Cl₂|SO₂/i,
    tip: 'Match one confirmatory test: pop / relight / milky / blue litmus / bleach / decolorize KMnO₄.',
    drill: 'Try the preferred test for your guess before you lock the answer.',
  },
  {
    match: /burette|cylinder|thermometer|meniscus|scale|Reading|Name/i,
    tip: 'Eye level + bottom of the meniscus. Burette numbers increase downwards.',
    drill: 'Do one more scale-reading question slowly before jumping topics.',
  },
]

function accuracy(attempts: number, correct: number): number {
  if (attempts <= 0) return 0
  return correct / attempts
}

function recentMistakes(progress: StudentProgress, limit = 8) {
  const all = Object.entries(progress.moduleProgress).flatMap(([moduleId, mp]) =>
    mp.mistakeLog.map((m) => ({ ...m, moduleId })),
  )
  return all.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, limit)
}

function coachFromText(blob: string): { tip: string; drill: string } | null {
  for (const row of MISTAKE_COACH) {
    if (row.match.test(blob)) return { tip: row.tip, drill: row.drill }
  }
  return null
}

/**
 * Local rule-based tutor — no API key.
 * Swap via setTutorAdapter() when you wire an LLM.
 */
export const ruleTutorAdapter: TutorAdapter = {
  recommendNext(progress, playableIds) {
    const candidates = playableIds.filter((id) => PLAYABLE_MODULES.includes(id))
    if (candidates.length === 0) return null

    const scored: TutorRecommendation[] = candidates.map((moduleId) => {
      const mp = progress.moduleProgress[moduleId]
      const attempts = mp?.attempts ?? 0
      const correct = mp?.correct ?? 0
      const acc = accuracy(attempts, correct)
      const recentWrong = (mp?.mistakeLog.length ?? 0) > 0 && acc < 0.7
      const neverTried = attempts === 0

      let priority = 0
      let reason = 'good warm-up for your level'

      if (neverTried) {
        priority = 50
        reason = "you haven't tried this station yet"
      } else if (acc < 0.4) {
        priority = 90 + (1 - acc) * 10
        reason = `accuracy is low here (${correct}/${attempts}) — worth another round`
      } else if (recentWrong) {
        priority = 70
        reason = 'recent slips in this module — a quick redo helps'
      } else if (acc < 0.75) {
        priority = 40
        reason = 'getting there — one more clear will lock it in'
      } else {
        priority = 15
        reason = 'strong here — keep the streak warm'
      }

      // Prefer weaker modules that match recent mistake topics
      const mist = recentMistakes(progress, 5)
        .filter((m) => m.moduleId === moduleId)
        .map((m) => `${m.questionId} ${m.correctAnswer}`)
        .join(' ')
      if (mist && coachFromText(mist)) priority += 8

      return {
        moduleId: moduleId as LabModuleId,
        title: (MODULE_TITLES[moduleId] ?? moduleId).toLowerCase(),
        reason,
        priority,
      }
    })

    scored.sort((a, b) => b.priority - a.priority)
    return scored[0] ?? null
  },

  explainAttempt(progress, result, level): TutorFeedback {
    const wrongBits = result.details
      .filter((d) => d.ok === false)
      .map((d) => `${d.label}: yours ${d.yours} / expected ${d.expected}`)
      .join(' · ')

    const blob = `${result.moduleId} ${result.studentSummary} ${result.expectedSummary} ${wrongBits} ${result.tip}`
    const matched = coachFromText(blob)

    if (result.correct) {
      return {
        sticky: 'nice — keep that streak warm!',
        coachNote:
          level === 'N'
            ? 'Solid work. Next time, try writing the observation in full SEAB style without peeking.'
            : 'Clean run. Challenge yourself: explain the chemistry aloud in one sentence, then try a harder station.',
        drill: 'Optional: replay once more under timed conditions.',
      }
    }

    const sticky = matched?.tip
      ? matched.tip.slice(0, 72) + (matched.tip.length > 72 ? '…' : '')
      : 'no stress — compare your line to the expected notes'

    const coachNote =
      matched?.tip ??
      result.tip ??
      'Compare your conclusion to the expected observation, then retry the same station.'

    const moduleAcc = progress.moduleProgress[result.moduleId]
    const drill =
      matched?.drill ??
      (moduleAcc && moduleAcc.attempts >= 2 && accuracy(moduleAcc.attempts, moduleAcc.correct) < 0.5
        ? 'Do this module twice more before switching topics — spaced practice beats hopping around.'
        : 'Retry once now while the expected answer is fresh.')

    return { sticky, coachNote, drill }
  },
}

let activeTutor: TutorAdapter = ruleTutorAdapter

export function getTutorAdapter(): TutorAdapter {
  return activeTutor
}

/** Later: setTutorAdapter(llmTutorAdapter) after you add an API */
export function setTutorAdapter(adapter: TutorAdapter) {
  activeTutor = adapter
}
