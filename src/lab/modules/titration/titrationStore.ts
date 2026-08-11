import { create } from 'zustand'
import type { ObservationEntry } from '../../labStore'

export type TitrationPhase = 'ready' | 'titrating' | 'near' | 'endpoint' | 'overshot'

interface TitrationState {
  volumeAdded: number
  phase: TitrationPhase
  drips: number
  overshotFast: boolean
  selectedAnswer: string | null
  feedback: string | null
  observations: ObservationEntry[]
  titreInput: string
  concInput: string

  reset: () => void
  addDrop: (amount?: number) => void
  selectAnswer: (id: string) => void
  setTitreInput: (v: string) => void
  setConcInput: (v: string) => void
  buildCheckPayload: () => {
    correct: boolean
    studentSummary: string
    expectedSummary: string
    details: Array<{ label: string; yours: string; expected: string; ok?: boolean }>
    tip: string
  }
}

/** Mock: 25.0 cm³ of 0.100 mol dm⁻³ HCl, NaOH unknown ≈ 0.102 → titre ~24.5 */
export const TITRE_TARGET = 24.5
const NEAR = 22
export const EXPECTED_CONC = 0.102 // mol dm⁻³ NaOH

function phaseFor(v: number): TitrationPhase {
  if (v <= 0.1) return 'ready'
  if (v < NEAR) return 'titrating'
  if (v < TITRE_TARGET - 0.35) return 'near'
  if (v <= TITRE_TARGET + 0.7) return 'endpoint'
  return 'overshot'
}

export function flaskColor(phase: TitrationPhase, volume: number): string {
  switch (phase) {
    case 'ready':
    case 'titrating':
      return 'rgba(240, 248, 255, 0.55)'
    case 'near':
      return `rgba(255, 182, 193, ${0.12 + (volume - NEAR) * 0.04})`
    case 'endpoint':
      return 'rgba(255, 140, 170, 0.62)'
    case 'overshot':
      return 'rgba(219, 39, 119, 0.72)'
  }
}

let obsN = 0
function note(list: ObservationEntry[], action: string, observation: string) {
  obsN += 1
  return [...list, { id: `tit-${obsN}`, action, observation, at: Date.now() }]
}

export const useTitrationStore = create<TitrationState>((set, get) => ({
  volumeAdded: 0,
  phase: 'ready',
  drips: 0,
  overshotFast: false,
  selectedAnswer: null,
  feedback: 'Acid + phenolphthalein in the flask. Open the burette tap slowly.',
  observations: [],
  titreInput: '',
  concInput: '',

  reset: () =>
    set({
      volumeAdded: 0,
      phase: 'ready',
      drips: 0,
      overshotFast: false,
      selectedAnswer: null,
      feedback: 'Flask rinsed. Ready for a new titre.',
      observations: [],
      titreInput: '',
      concInput: '',
    }),

  addDrop: (amount = 0.15) => {
    const prev = get().volumeAdded
    const volumeAdded = Math.min(40, prev + amount)
    const phase = phaseFor(volumeAdded)
    const prevPhase = get().phase
    let observations = get().observations
    let overshotFast = get().overshotFast
    let feedback = get().feedback

    // Fast addition near endpoint → overshoot flag
    if (prev >= NEAR && amount > 0.35 && volumeAdded > TITRE_TARGET) {
      overshotFast = true
      feedback = 'Whoa — that was a fast stream near the end. You likely overshot!'
      observations = note(observations, 'Opened tap wide near endpoint', 'Deep pink — overshot risk.')
    }

    if (prevPhase !== phase) {
      if (phase === 'near') {
        observations = note(observations, 'Approaching endpoint', 'Faint pink flashes — slow to dropwise.')
        feedback = 'Getting close… drip slowly now.'
      } else if (phase === 'endpoint') {
        observations = note(
          observations,
          `Stopped around ${volumeAdded.toFixed(2)} cm³`,
          'Lasting pale pink — endpoint reached.',
        )
        feedback = 'Soft pink lasting — nice endpoint! Record the titre.'
      } else if (phase === 'overshot') {
        observations = note(observations, 'Continued past endpoint', 'Deep pink — titre is high.')
        feedback = 'Deep pink = past the endpoint. Note it, or reset and go slower.'
      } else if (phase === 'titrating' && prevPhase === 'ready') {
        observations = note(observations, 'Started adding NaOH', 'Solution still colourless.')
      }
    }

    set({
      volumeAdded,
      phase,
      drips: get().drips + 1,
      overshotFast,
      observations,
      feedback,
    })
  },

  selectAnswer: (selectedAnswer) => set({ selectedAnswer }),
  setTitreInput: (titreInput) => set({ titreInput }),
  setConcInput: (concInput) => set({ concInput }),

  buildCheckPayload: () => {
    const { selectedAnswer, phase, volumeAdded, titreInput, concInput, overshotFast } = get()
    const atEndpoint =
      phase === 'endpoint' ||
      (volumeAdded >= TITRE_TARGET - 0.9 && volumeAdded <= TITRE_TARGET + 1.1)

    const titreNum = Number.parseFloat(titreInput)
    const concNum = Number.parseFloat(concInput)
    const titreOk = !Number.isNaN(titreNum) && Math.abs(titreNum - volumeAdded) < 0.4
    const concOk = !Number.isNaN(concNum) && Math.abs(concNum - EXPECTED_CONC) < 0.008
    const atEndpointOk = atEndpoint && !overshotFast

    const correct =
      selectedAnswer === 'endpoint-pink' &&
      atEndpointOk &&
      (titreInput === '' || titreOk) &&
      (concInput === '' || concOk)

    const studentSummary = `Stopped at ${volumeAdded.toFixed(2)} cm³ (${phase}). Answer: ${selectedAnswer ?? '—'}. Titre entered: ${titreInput || '—'}. [NaOH] entered: ${concInput || '—'} mol dm⁻³.`
    const expectedSummary = `Endpoint at lasting pale pink ≈ ${TITRE_TARGET.toFixed(2)} cm³. With 25.0 cm³ of 0.100 mol dm⁻³ HCl, [NaOH] ≈ ${EXPECTED_CONC.toFixed(3)} mol dm⁻³.`

    return {
      correct,
      studentSummary,
      expectedSummary,
      details: [
        {
          label: 'Endpoint idea',
          yours: selectedAnswer ?? '—',
          expected: 'lasting pale pink',
          ok: selectedAnswer === 'endpoint-pink',
        },
        {
          label: 'Volume at stop',
          yours: `${volumeAdded.toFixed(2)} cm³ (${phase})`,
          expected: `≈ ${TITRE_TARGET.toFixed(2)} cm³`,
          ok: atEndpoint,
        },
        {
          label: 'Titre recorded',
          yours: titreInput || '(skipped)',
          expected: volumeAdded.toFixed(2),
          ok: titreInput === '' ? undefined : titreOk,
        },
        {
          label: '[NaOH] calc',
          yours: concInput || '(skipped)',
          expected: EXPECTED_CONC.toFixed(3),
          ok: concInput === '' ? undefined : concOk,
        },
        {
          label: 'Near-end speed',
          yours: overshotFast ? 'too fast' : 'ok',
          expected: 'dropwise',
          ok: !overshotFast,
        },
      ],
      tip: 'Near the end, use fine control on the tap. Record titre to 2 d.p. n(acid)=n(base) for 1:1 HCl/NaOH.',
    }
  },
}))

export const TITRATION_QUESTION = {
  prompt:
    'You are titrating HCl with NaOH using phenolphthalein. When should you stop adding alkali?',
  choices: [
    { id: 'endpoint-pink', label: 'When a lasting pale pink colour appears' },
    { id: 'deep-red', label: 'When the solution turns deep red/purple' },
    { id: 'first-splash', label: 'After the first drop of NaOH' },
    { id: 'empty', label: 'When the burette is empty' },
  ],
  notes: [
    'Phenolphthalein is colourless in acid, pink in alkali.',
    'Endpoint ≈ first lasting pale pink (swirl).',
    'Near the end: dropwise. Fast streams → overshoot.',
    'Titre to 2 d.p. For 1:1, c₁V₁ = c₂V₂.',
  ],
}
