import { create } from 'zustand'
import { LAB_MODULE_LEVELS } from '../data/syllabusLevels'
import { matchesLevelFilter, type SyllabusLevel } from '../data/types'
import { loadContentLevelFilter } from '../lib/contentLevel'
import { fromProgressLevel, toProgressLevel, useProgressStore } from '../progress'
import type { MistakeEntry } from '../progress'

export type AppTrack = 'home' | 'organic' | 'lab'

/** N-Level / O-Level (6092) / A-Level H2 (9729) */
export type ExamLevel = 'n' | 'o' | 'a'

export type LabModuleId =
  | 'apparatus'
  | 'gases-basic'
  | 'separation-basic'
  | 'safety'
  | 'titration'
  | 'cations'
  | 'anions'
  | 'gases'
  | 'separation'
  | 'organic-fg'
  | 'kinetics'
  | 'enthalpy'
  | 'planning'

export type LabScreen = 'level-select' | 'menu' | 'challenge' | LabModuleId | 'results'

/** Free practice stations vs random mixed test */
export type LabPlayMode = 'practice' | 'test'

export type MascotMood = 'idle' | 'cheer' | 'curious' | 'think'

export type ObservationEntry = {
  id: string
  action: string
  observation: string
  at: number
}

export type AttemptResult = {
  moduleId: LabModuleId
  moduleTitle: string
  correct: boolean
  studentSummary: string
  expectedSummary: string
  observations: ObservationEntry[]
  details: Array<{ label: string; yours: string; expected: string; ok?: boolean }>
  xpEarned: number
  tip: string
}

export type ModuleStatus = 'ready' | 'soon'

export type LabModuleDef = {
  id: LabModuleId
  title: string
  blurb: string
  /** Legacy N/O/A array for LevelSelect compatibility */
  levels: ExamLevel[]
  /** Syllabus content tag used by home O/A/Both filter */
  level: SyllabusLevel
  status: ModuleStatus
  accent: string
  syllabusTag: string
}

function currentExamLevel(): ExamLevel | null {
  return fromProgressLevel(useProgressStore.getState().progress.level)
}

interface LabState {
  track: AppTrack
  labScreen: LabScreen
  playMode: LabPlayMode
  stubModuleId: LabModuleId | null
  notebookOpen: boolean
  mascotMood: MascotMood
  lastResult: AttemptResult | null

  setTrack: (t: AppTrack) => void
  setExamLevel: (level: ExamLevel) => void
  clearExamLevel: () => void
  setPlayMode: (mode: LabPlayMode) => void
  startChallenge: () => void
  openLabModule: (id: LabModuleId) => void
  setLabScreen: (s: LabScreen) => void
  setNotebookOpen: (open: boolean) => void
  setMascotMood: (m: MascotMood) => void
  finishAttempt: (result: AttemptResult) => void
  backToLabMenu: () => void
  goHome: () => void
}

/** Modules playable today (rest show Coming soon stub) */
export const PLAYABLE_MODULES: LabModuleId[] = [
  'apparatus',
  'cations',
  'titration',
  'gases',
  'planning',
]

const labModuleSeeds: Array<Omit<LabModuleDef, 'level'>> = [
  {
    id: 'apparatus',
    title: 'Apparatus & Measurement',
    blurb: 'Name the kit and read burette / measuring cylinder / thermometer scales.',
    levels: ['n', 'o', 'a'],
    status: 'ready',
    accent: 'from-[#38bdf8] to-[#0284c7]',
    syllabusTag: 'N · foundational',
  },
  {
    id: 'gases-basic',
    title: 'Simple Gas Tests',
    blurb: 'O₂, CO₂, H₂ — glowing splint, limewater, squeaky pop.',
    levels: ['n'],
    status: 'soon',
    accent: 'from-[#fb923c] to-[#ea580c]',
    syllabusTag: 'N-Level',
  },
  {
    id: 'separation-basic',
    title: 'Basic Separation',
    blurb: 'Filtration, evaporation, simple distillation — pick the right method.',
    levels: ['n'],
    status: 'soon',
    accent: 'from-[#34d399] to-[#059669]',
    syllabusTag: 'N-Level',
  },
  {
    id: 'safety',
    title: 'Safety & Hazard Symbols',
    blurb: 'Match hazard icons to correct handling — exam habit builder.',
    levels: ['n', 'o'],
    status: 'soon',
    accent: 'from-[#fbbf24] to-[#d97706]',
    syllabusTag: 'N / O',
  },
  {
    id: 'titration',
    title: 'Acid–Base Titration',
    blurb: 'Burette drips, dropwise near endpoint, overshoot check, concentration.',
    levels: ['o', 'a'],
    status: 'ready',
    accent: 'from-[#5b8def] to-[#3b6fd4]',
    syllabusTag: 'O 6092 · Paper 3',
  },
  {
    id: 'cations',
    title: 'Cation Tests (QA)',
    blurb: 'NaOH / NH₃ dropwise then excess — ppt colour & solubility (SEAB style).',
    levels: ['o', 'a'],
    status: 'ready',
    accent: 'from-[#1aa6a0] to-[#0d7f7a]',
    syllabusTag: 'O 6092 · QA',
  },
  {
    id: 'anions',
    title: 'Anion Tests (QA)',
    blurb: 'Dilute acid, BaCl₂, AgNO₃ — gas and precipitate observations.',
    levels: ['o', 'a'],
    status: 'soon',
    accent: 'from-[#2dd4bf] to-[#0f766e]',
    syllabusTag: 'O 6092 · QA',
  },
  {
    id: 'gases',
    title: 'Tests for Gases',
    blurb: 'H₂, O₂, CO₂, NH₃, Cl₂, SO₂ — match test to observation.',
    levels: ['o', 'a'],
    status: 'ready',
    accent: 'from-[#ff7a59] to-[#e85d3d]',
    syllabusTag: 'O / A',
  },
  {
    id: 'separation',
    title: 'Separation & Chromatography',
    blurb: 'Distillation + paper chromatography with Rf calculation.',
    levels: ['o', 'a'],
    status: 'soon',
    accent: 'from-[#4ade80] to-[#16a34a]',
    syllabusTag: 'O / A',
  },
  {
    id: 'organic-fg',
    title: 'Organic Functional Group Tests',
    blurb: "Tollens' / Fehling's, iodoform, acidified KMnO₄; Br₂(aq) decolourises (unsaturation test); Br₂ in CCl₄ for addition in synthesis.",
    levels: ['a'],
    status: 'soon',
    accent: 'from-[#c084fc] to-[#7c3aed]',
    syllabusTag: 'A H2 9729',
  },
  {
    id: 'kinetics',
    title: 'Rates of Reaction',
    blurb: 'Disappearing cross / gas syringe — record times, think about rate.',
    levels: ['a'],
    status: 'soon',
    accent: 'from-[#f59e0b] to-[#d97706]',
    syllabusTag: 'A H2 9729',
  },
  {
    id: 'enthalpy',
    title: 'Enthalpy (Calorimetry)',
    blurb: 'Thermometer graph, calculate ΔH from your own readings.',
    levels: ['a'],
    status: 'soon',
    accent: 'from-[#fb7185] to-[#e11d48]',
    syllabusTag: 'A H2 9729',
  },
  {
    id: 'planning',
    title: 'Planning (P)',
    blurb: 'Design a method for a given problem and get clear feedback on what to include.',
    levels: ['o', 'a'],
    status: 'ready',
    accent: 'from-[#94a3b8] to-[#475569]',
    syllabusTag: 'O / A · Planning',
  },
]

export const LAB_MODULES: LabModuleDef[] = labModuleSeeds.map((m) => ({
  ...m,
  level: LAB_MODULE_LEVELS[m.id] ?? 'A',
}))

export const LEVEL_META: Record<
  ExamLevel,
  { title: string; exam: string; blurb: string; scaffolding: string }
> = {
  n: {
    title: 'N-Level',
    exam: 'Basic practical skills',
    blurb: 'Apparatus, simple gas tests, separation, and safety — with extra hints.',
    scaffolding: 'extra hints',
  },
  o: {
    title: 'O-Level',
    exam: 'SEAB 6092 Paper 3',
    blurb: 'Titration, qualitative analysis, gas tests, and planning — with exam-style observations.',
    scaffolding: 'balanced hints',
  },
  a: {
    title: 'A-Level H2',
    exam: 'SEAB 9729',
    blurb: 'Planning practice plus the core practical skills — fewer hints, fuller conclusions.',
    scaffolding: 'fewer hints',
  },
}

export function modulesForLevel(level: ExamLevel): LabModuleDef[] {
  const contentFilter = loadContentLevelFilter()
  return LAB_MODULES.filter(
    (m) => m.levels.includes(level) && matchesLevelFilter(m.level, contentFilter),
  )
}

/**
 * UI / navigation store only.
 * XP, streak, level, and module stats live in `useProgress` — never write localStorage here.
 */
export const useLabStore = create<LabState>((set) => ({
  track: 'home',
  labScreen: 'level-select',
  playMode: 'practice',
  stubModuleId: null,
  notebookOpen: false,
  mascotMood: 'idle',
  lastResult: null,

  setTrack: (track) => {
    if (track === 'lab') {
      const level = currentExamLevel()
      set({
        track: 'lab',
        labScreen: level ? 'menu' : 'level-select',
        lastResult: null,
        mascotMood: 'idle',
      })
      return
    }
    set({
      track,
      lastResult: null,
      mascotMood: 'idle',
    })
  },

  setExamLevel: (examLevel) => {
    useProgressStore.getState().setLevel(toProgressLevel(examLevel))
    set({
      track: 'lab',
      labScreen: 'menu',
      lastResult: null,
      mascotMood: 'cheer',
    })
  },

  clearExamLevel: () => {
    useProgressStore.getState().setLevel(null)
    set({ labScreen: 'level-select', lastResult: null })
  },

  setPlayMode: (playMode) => set({ playMode }),

  startChallenge: () =>
    set({
      track: 'lab',
      labScreen: 'challenge',
      playMode: 'test',
      lastResult: null,
      notebookOpen: false,
      mascotMood: 'curious',
    }),

  openLabModule: (id) => {
    if (PLAYABLE_MODULES.includes(id)) {
      set({
        track: 'lab',
        labScreen: id,
        lastResult: null,
        stubModuleId: null,
        mascotMood: 'idle',
        notebookOpen: false,
      })
    } else {
      set({
        track: 'lab',
        labScreen: id,
        stubModuleId: id,
        lastResult: null,
        mascotMood: 'curious',
        notebookOpen: false,
      })
    }
  },

  setLabScreen: (labScreen) => set({ labScreen }),
  setNotebookOpen: (notebookOpen) => set({ notebookOpen }),
  setMascotMood: (mascotMood) => set({ mascotMood }),

  finishAttempt: (result) => {
    const mistakes: MistakeEntry[] = result.details
      .filter((d) => d.ok === false)
      .map((d) => ({
        questionId: `${result.moduleId}:${d.label}`,
        studentAnswer: d.yours,
        correctAnswer: d.expected,
        timestamp: new Date().toISOString(),
      }))

    useProgressStore.getState().recordAttempt({
      moduleId: result.moduleId,
      correct: result.correct,
      xpEarned: result.xpEarned,
      mistakes,
    })

    set({
      lastResult: result,
      labScreen: 'results',
      mascotMood: result.correct ? 'cheer' : 'curious',
    })
  },

  backToLabMenu: () =>
    set({
      track: 'lab',
      labScreen: currentExamLevel() ? 'menu' : 'level-select',
      lastResult: null,
      stubModuleId: null,
      notebookOpen: false,
      mascotMood: 'idle',
    }),

  goHome: () =>
    set({
      track: 'home',
      lastResult: null,
      stubModuleId: null,
      notebookOpen: false,
      mascotMood: 'idle',
    }),
}))
