import { create } from 'zustand'
import type { ObservationEntry } from '../../labStore'
import {
  APPARATUS_BANK,
  type ApparatusId,
  type ApparatusQuestion,
} from './apparatusData'

interface ApparatusState {
  index: number
  answers: Record<string, string>
  observations: ObservationEntry[]
  feedback: string | null
  showHint: boolean

  current: () => ApparatusQuestion
  setAnswer: (qid: string, value: string) => void
  next: () => void
  prev: () => void
  setShowHint: (v: boolean) => void
  reset: () => void
  logIdentify: (name: string) => void
  logScale: (reading: string) => void
  buildCheckPayload: () => {
    correct: boolean
    studentSummary: string
    expectedSummary: string
    details: Array<{ label: string; yours: string; expected: string; ok?: boolean }>
    tip: string
  }
}

let obsN = 0
function push(list: ObservationEntry[], action: string, observation: string) {
  obsN += 1
  return [...list, { id: `app-${obsN}`, action, observation, at: Date.now() }]
}

function normalize(q: ApparatusQuestion, raw: string): string {
  if (q.kind === 'identify') return raw.trim()
  const n = Number.parseFloat(raw.replace(',', '.'))
  if (Number.isNaN(n)) return raw.trim()
  return n.toFixed(q.decimals)
}

function isCorrect(q: ApparatusQuestion, raw: string | undefined): boolean {
  if (!raw) return false
  if (q.kind === 'identify') return raw === q.apparatusId
  const n = Number.parseFloat(raw.replace(',', '.'))
  if (Number.isNaN(n)) return false
  const tol = q.decimals === 0 ? 0.51 : 0.15
  return Math.abs(n - q.answer) <= tol
}

export const useApparatusStore = create<ApparatusState>((set, get) => ({
  index: 0,
  answers: {},
  observations: [],
  feedback: 'Name the apparatus, then practise reading scales.',
  showHint: false,

  current: () => APPARATUS_BANK[get().index]!,

  setAnswer: (qid, value) => set({ answers: { ...get().answers, [qid]: value } }),

  next: () => {
    const i = Math.min(APPARATUS_BANK.length - 1, get().index + 1)
    set({ index: i, showHint: false, feedback: null })
  },

  prev: () => {
    const i = Math.max(0, get().index - 1)
    set({ index: i, showHint: false, feedback: null })
  },

  setShowHint: (showHint) => set({ showHint }),

  reset: () =>
    set({
      index: 0,
      answers: {},
      observations: [],
      feedback: 'Fresh set — take your time with the meniscus!',
      showHint: false,
    }),

  logIdentify: (name) => {
    set({
      observations: push(get().observations, 'Identified apparatus', name),
    })
  },

  logScale: (reading) => {
    set({
      observations: push(get().observations, 'Recorded scale reading', reading),
    })
  },

  buildCheckPayload: () => {
    const details = APPARATUS_BANK.map((q) => {
      const raw = get().answers[q.id]
      const ok = isCorrect(q, raw)
      const expected =
        q.kind === 'identify'
          ? q.choices.find((c) => c.id === q.apparatusId)?.label ?? q.apparatusId
          : `${q.answer.toFixed(q.decimals)} ${q.unit}`
      const yours =
        q.kind === 'identify'
          ? q.choices.find((c) => c.id === (raw as ApparatusId))?.label ?? raw ?? '—'
          : raw
            ? `${normalize(q, raw)} ${q.unit}`
            : '—'
      return {
        label: q.kind === 'identify' ? `Name: ${q.id}` : `Reading: ${q.scale}`,
        yours,
        expected,
        ok,
      }
    })
    const correctCount = details.filter((d) => d.ok).length
    const correct = correctCount === details.length
    return {
      correct,
      studentSummary: `Got ${correctCount}/${details.length} correct.`,
      expectedSummary:
        'All apparatus named correctly; scale readings match the meniscus / liquid thread within tolerance.',
      details,
      tip: 'Eye level + bottom of meniscus. On a burette, numbers increase as you go down.',
    }
  },
}))
