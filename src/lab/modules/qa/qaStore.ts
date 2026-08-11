import { create } from 'zustand'
import type { ObservationEntry } from '../../labStore'
import {
  CATION_PROFILES,
  pickRandomCation,
  precipitateFor,
  type BaseReagent,
  type CationId,
  type CationProfile,
  type DoseStage,
} from './qaData'

type TubeState = {
  reagent: BaseReagent | null
  stage: DoseStage
  drops: number
  warmed: boolean
}

interface QaState {
  unknown: CationProfile
  tube: TubeState
  observations: ObservationEntry[]
  guess: CationId | null
  feedback: string | null

  reset: () => void
  addDrops: (reagent: BaseReagent, amount?: number) => void
  warmTube: () => void
  setGuess: (id: CationId) => void
  getPrecipitate: () => ReturnType<typeof precipitateFor>
  buildCheckPayload: () => {
    correct: boolean
    studentSummary: string
    expectedSummary: string
    details: Array<{ label: string; yours: string; expected: string; ok?: boolean }>
    tip: string
  }
}

function freshTube(): TubeState {
  return { reagent: null, stage: 'none', drops: 0, warmed: false }
}

let obsCounter = 0
function pushObs(
  list: ObservationEntry[],
  action: string,
  observation: string,
): ObservationEntry[] {
  obsCounter += 1
  return [...list, { id: `qa-${obsCounter}`, action, observation, at: Date.now() }]
}

export const useQaStore = create<QaState>((set, get) => ({
  unknown: pickRandomCation(),
  tube: freshTube(),
  observations: [],
  guess: null,
  feedback: null,

  reset: () =>
    set({
      unknown: pickRandomCation(),
      tube: freshTube(),
      observations: [],
      guess: null,
      feedback: 'New unknown sample ready. Add NaOH or NH₃ dropwise, then excess.',
    }),

  addDrops: (reagent, amount = 1) => {
    const { tube, unknown, observations } = get()
    // Switching reagent resets tube for clarity in this prototype
    let next = { ...tube }
    let obs = observations
    if (tube.reagent && tube.reagent !== reagent) {
      next = freshTube()
      obs = pushObs(obs, `Switched to ${reagent}`, 'Fresh aliquot assumed for comparison.')
    }
    next.reagent = reagent
    next.drops += amount
    const prevStage = next.stage
    if (next.drops <= 3) next.stage = 'few'
    else next.stage = 'excess'

    const ppt = precipitateFor(unknown, reagent, next.stage)
    const stageLabel = next.stage === 'few' ? 'a few drops' : 'excess'
    let observation = 'no visible reaction'
    if (ppt) {
      if (ppt.dissolved) {
        observation =
          next.stage === 'excess'
            ? `ppt dissolves / soluble in excess ${reagent} — ${ppt.label}`
            : ppt.label
      } else if (ppt.texture === 'none') {
        observation = 'no ppt'
      } else {
        observation =
          next.stage === 'excess'
            ? `${ppt.label}, insoluble in excess ${reagent}`
            : ppt.label
      }
    }

    if (prevStage !== next.stage || amount > 0) {
      obs = pushObs(obs, `Added ${stageLabel} of ${reagent}(aq)`, observation)
    }

    set({
      tube: next,
      observations: obs,
      feedback: observation,
    })
  },

  warmTube: () => {
    const { unknown, tube, observations } = get()
    if (unknown.id !== 'NH4+' || tube.reagent !== 'NaOH') {
      set({
        observations: pushObs(
          observations,
          'Warmed the mixture gently',
          'No distinctive ammonia smell / litmus change expected for this ion with this reagent.',
        ),
        feedback: 'Warming didn’t reveal NH₃ — try another approach or ion.',
        tube: { ...tube, warmed: true },
      })
      return
    }
    set({
      tube: { ...tube, warmed: true },
      observations: pushObs(
        observations,
        'Warmed with NaOH(aq)',
        'Colourless gas evolved — turns damp red litmus blue (NH₃).',
      ),
      feedback: 'Ammonia gas! Classic NH₄⁺ confirmation.',
    })
  },

  setGuess: (guess) => set({ guess, feedback: null }),

  getPrecipitate: () => {
    const { unknown, tube } = get()
    if (!tube.reagent || tube.stage === 'none') return null
    return precipitateFor(unknown, tube.reagent, tube.stage)
  },

  buildCheckPayload: () => {
    const { unknown, guess, tube, observations } = get()
    const correct = guess === unknown.answerId
    const profile = CATION_PROFILES.find((c) => c.id === guess)
    const studentSummary = guess
      ? `I think the cation is ${profile?.formula ?? guess} (${profile?.name ?? ''}).`
      : 'No cation selected.'
    const expectedSummary = `Unknown was ${unknown.formula} (${unknown.name}). ${unknown.hint}`

    const naohFew = precipitateFor(unknown, 'NaOH', 'few')
    const naohEx = precipitateFor(unknown, 'NaOH', 'excess')
    const details = [
      {
        label: 'Your ID',
        yours: guess ?? '—',
        expected: unknown.id,
        ok: correct,
      },
      {
        label: 'NaOH (few → excess)',
        yours:
          tube.reagent === 'NaOH'
            ? `${tube.stage} (${tube.drops} drops)`
            : 'not fully explored',
        expected: `${naohFew?.label ?? 'no ppt'} → ${naohEx?.label ?? 'no ppt'}`,
      },
      {
        label: 'Observations logged',
        yours: `${observations.length} entries`,
        expected: 'Compare with syllabus table',
      },
    ]

    return {
      correct,
      studentSummary,
      expectedSummary,
      details,
      tip: unknown.hint,
    }
  },
}))
