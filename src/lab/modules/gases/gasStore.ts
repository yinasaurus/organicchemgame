import { create } from 'zustand'
import type { ObservationEntry } from '../../labStore'
import {
  GASES,
  pickRandomGas,
  type GasProfile,
  type TestMethodId,
} from './gasData'

interface GasState {
  unknown: GasProfile
  selectedTest: TestMethodId | null
  lastResultText: string | null
  animation: GasProfile['animation'] | null
  observations: ObservationEntry[]
  guess: string | null
  feedback: string | null

  reset: () => void
  selectTest: (id: TestMethodId) => void
  applyTest: () => void
  setGuess: (id: string) => void
  buildCheckPayload: () => {
    correct: boolean
    studentSummary: string
    expectedSummary: string
    details: Array<{ label: string; yours: string; expected: string; ok?: boolean }>
    tip: string
  }
}

let n = 0
function obs(list: ObservationEntry[], action: string, observation: string) {
  n += 1
  return [...list, { id: `gas-${n}`, action, observation, at: Date.now() }]
}

function resultFor(gas: GasProfile, test: TestMethodId): { text: string; anim: GasProfile['animation'] | null; positive: boolean } {
  if (test === gas.correctTest) {
    return { text: gas.result, anim: gas.animation, positive: true }
  }
  // Wrong test — mild negative observations
  const miss: Record<TestMethodId, string> = {
    'lighted-splint': 'Splint burns normally — no sharp pop.',
    'glowing-splint': 'Splint stays glowing — does not relight.',
    limewater: 'Limewater stays clear.',
    'damp-red-litmus': 'Litmus stays red (or no lasting blue).',
    'damp-blue-litmus': 'No clear bleach / unexpected colour change.',
    'acid-kmno4': 'Purple colour remains.',
  }
  return { text: miss[test], anim: null, positive: false }
}

export const useGasStore = create<GasState>((set, get) => ({
  unknown: pickRandomGas(),
  selectedTest: null,
  lastResultText: null,
  animation: null,
  observations: [],
  guess: null,
  feedback: 'Pick a test method, drag it to the tube mouth, watch what happens.',

  reset: () =>
    set({
      unknown: pickRandomGas(),
      selectedTest: null,
      lastResultText: null,
      animation: null,
      observations: [],
      guess: null,
      feedback: 'New unknown gas collected. Choose a test!',
    }),

  selectTest: (selectedTest) =>
    set({
      selectedTest,
      feedback: 'Ready — drag to the tube mouth or tap Apply test.',
    }),

  applyTest: () => {
    const { unknown, selectedTest, observations } = get()
    if (!selectedTest) {
      set({ feedback: 'Choose a test method first.' })
      return
    }
    const r = resultFor(unknown, selectedTest)
    const label =
      selectedTest === 'lighted-splint'
        ? 'Lighted splint'
        : selectedTest === 'glowing-splint'
          ? 'Glowing splint'
          : selectedTest === 'limewater'
            ? 'Limewater'
            : selectedTest === 'damp-red-litmus'
              ? 'Damp red litmus'
              : selectedTest === 'damp-blue-litmus'
                ? 'Damp blue litmus'
                : 'Acidified KMnO₄'
    set({
      lastResultText: r.text,
      animation: r.anim,
      observations: obs(observations, `Applied ${label}`, r.text),
      feedback: r.positive ? `Positive — ${r.text}` : `No match — ${r.text}`,
    })
  },

  setGuess: (guess) => set({ guess }),

  buildCheckPayload: () => {
    const { unknown, guess, selectedTest, lastResultText, observations } = get()
    const correct = guess === unknown.id
    const gas = GASES.find((g) => g.id === guess)
    return {
      correct,
      studentSummary: `Gas ID: ${guess ?? '—'}${gas ? ` (${gas.name})` : ''}. Last test: ${selectedTest ?? '—'} → ${lastResultText ?? '—'}`,
      expectedSummary: `Unknown was ${unknown.formula} (${unknown.name}). Best test: ${unknown.correctTest}. ${unknown.result}`,
      details: [
        { label: 'Identity', yours: guess ?? '—', expected: unknown.id, ok: correct },
        {
          label: 'Preferred test',
          yours: selectedTest ?? '—',
          expected: unknown.correctTest,
          ok: selectedTest === unknown.correctTest,
        },
        {
          label: 'Tests run',
          yours: `${observations.length}`,
          expected: '≥1 confirmatory',
        },
      ],
      tip: unknown.result,
    }
  },
}))
