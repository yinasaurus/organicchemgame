import { create } from 'zustand'
import type { ObservationEntry } from '../../labStore'
import { DROP_ML, QA_TUBE_ID, useVesselStore } from '../../vessels'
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

function syncQaVessel(opts: {
  liquid: string
  ppt: ReturnType<typeof precipitateFor>
  volumeMl: number
  bubbling?: boolean
  gasLabel?: string
}) {
  const vs = useVesselStore.getState()
  vs.ensureVessel({
    id: QA_TUBE_ID,
    kind: 'tube',
    label: 'Unknown (aq)',
    capacityMl: 10,
    contents: [{ id: 'unknown', label: 'unknown', volumeMl: 5, color: opts.liquid }],
    color: opts.liquid,
    temperatureC: 25,
  })
  vs.replaceContents(
    QA_TUBE_ID,
    [{ id: 'unknown', label: 'unknown', volumeMl: Math.min(10, opts.volumeMl), color: opts.liquid }],
    opts.liquid,
  )
  vs.setPrecipitate(QA_TUBE_ID, opts.ppt)
  vs.setGas(
    QA_TUBE_ID,
    opts.bubbling ? { label: opts.gasLabel ?? 'gas', bubbling: true } : null,
  )
}

function qaLiquidColor(unknown: CationProfile, ppt: ReturnType<typeof precipitateFor>): string {
  if (ppt?.dissolved && ppt.color !== 'transparent') return ppt.color
  if (unknown.id === 'Cu2+') return 'rgba(147, 197, 253, 0.45)'
  if (unknown.id === 'Fe3+') return 'rgba(253, 186, 116, 0.35)'
  return 'rgba(200, 230, 245, 0.5)'
}

export const useQaStore = create<QaState>((set, get) => ({
  unknown: pickRandomCation(),
  tube: freshTube(),
  observations: [],
  guess: null,
  feedback: null,

  reset: () => {
    const unknown = pickRandomCation()
    useVesselStore.getState().resetVessel(QA_TUBE_ID, {
      kind: 'tube',
      label: 'Unknown (aq)',
      capacityMl: 10,
      contents: [
        {
          id: 'unknown',
          label: 'unknown',
          volumeMl: 5,
          color: qaLiquidColor(unknown, null),
        },
      ],
      color: qaLiquidColor(unknown, null),
      temperatureC: 25,
      precipitate: null,
      gas: null,
    })
    useVesselStore.getState().clearObservations()
    set({
      unknown,
      tube: freshTube(),
      observations: [],
      guess: null,
      feedback: 'New unknown sample ready. Add NaOH or NH₃ dropwise, then excess.',
    })
  },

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

    const liquid = qaLiquidColor(unknown, ppt)
    const volumeMl = 5 + next.drops * DROP_ML
    syncQaVessel({ liquid, ppt, volumeMl })
    useVesselStore.getState().appendObservation(
      `Added ${amount} drop(s) ${reagent}(aq) (${(amount * DROP_ML).toFixed(2)} mL)`,
      observation,
    )

    set({
      tube: next,
      observations: obs,
      feedback: observation,
    })
  },

  warmTube: () => {
    const { unknown, tube, observations } = get()
    if (unknown.id !== 'NH4+' || tube.reagent !== 'NaOH') {
      const line = pushObs(
        observations,
        'Warmed the mixture gently',
        'No distinctive ammonia smell / litmus change expected for this ion with this reagent.',
      )
      useVesselStore.getState().appendObservation(
        'Warmed the mixture gently',
        'No distinctive ammonia smell / litmus change expected for this ion with this reagent.',
      )
      set({
        observations: line,
        feedback: 'Warming didn’t reveal NH₃ — try another approach or ion.',
        tube: { ...tube, warmed: true },
      })
      return
    }
    syncQaVessel({
      liquid: qaLiquidColor(unknown, null),
      ppt: null,
      volumeMl: 5 + tube.drops * DROP_ML,
      bubbling: true,
      gasLabel: 'NH₃',
    })
    useVesselStore.getState().setTemperature(QA_TUBE_ID, 40)
    useVesselStore.getState().appendObservation(
      'Warmed with NaOH(aq)',
      'Colourless gas evolved — turns damp red litmus blue (NH₃).',
    )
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
