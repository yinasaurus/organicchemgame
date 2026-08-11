import { create } from 'zustand'
import { getProgressStorage } from './storage'
import {
  PROGRESS_SAVE_DEBOUNCE_MS,
  capMistakeLog,
  computeNextStreak,
  createFreshProgress,
  emptyModuleProgress,
  todayISODate,
  type MistakeEntry,
  type ModuleProgressEntry,
  type ProgressLevel,
  type StudentProgress,
} from './types'

export type RecordAttemptInput = {
  moduleId: string
  correct: boolean
  xpEarned: number
  mistakes?: MistakeEntry[]
}

interface ProgressState {
  progress: StudentProgress
  hydrated: boolean
  hydrate: () => Promise<void>
  setLevel: (level: ProgressLevel | null) => void
  recordAttempt: (input: RecordAttemptInput) => void
  resetProgress: () => Promise<void>
  getModuleProgress: (moduleId: string) => ModuleProgressEntry
}

let saveTimer: ReturnType<typeof setTimeout> | null = null
let pendingWrite: StudentProgress | null = null

function scheduleSave(progress: StudentProgress) {
  pendingWrite = progress
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    const snapshot = pendingWrite
    pendingWrite = null
    saveTimer = null
    if (snapshot) void getProgressStorage().save(snapshot)
  }, PROGRESS_SAVE_DEBOUNCE_MS)
}

/** Flush immediately (level change, reset, before unload) */
export function flushProgressSave() {
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = null
  }
  if (pendingWrite) {
    const snapshot = pendingWrite
    pendingWrite = null
    void getProgressStorage().save(snapshot)
  }
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  progress: createFreshProgress(),
  hydrated: false,

  hydrate: async () => {
    const progress = await getProgressStorage().load()
    set({ progress, hydrated: true })
  },

  setLevel: (level) => {
    const progress: StudentProgress = { ...get().progress, level }
    set({ progress })
    // Level select is a meaningful event — flush soon via debounce
    scheduleSave(progress)
  },

  recordAttempt: ({ moduleId, correct, xpEarned, mistakes = [] }) => {
    const prev = get().progress
    const today = todayISODate()
    const now = new Date().toISOString()
    const streak = computeNextStreak(prev, correct, today)
    const existing = prev.moduleProgress[moduleId] ?? emptyModuleProgress()
    const mistakeLog = capMistakeLog([
      ...existing.mistakeLog,
      ...mistakes.map((m) => ({
        ...m,
        timestamp: m.timestamp || now,
      })),
    ])

    const moduleEntry: ModuleProgressEntry = {
      attempts: existing.attempts + 1,
      correct: existing.correct + (correct ? 1 : 0),
      lastAttemptDate: now,
      mistakeLog,
    }

    const progress: StudentProgress = {
      ...prev,
      xp: prev.xp + Math.max(0, xpEarned),
      streak,
      lastPlayedDate: today,
      moduleProgress: {
        ...prev.moduleProgress,
        [moduleId]: moduleEntry,
      },
    }

    set({ progress })
    scheduleSave(progress)
  },

  resetProgress: async () => {
    flushProgressSave()
    await getProgressStorage().clear()
    const progress = createFreshProgress()
    await getProgressStorage().save(progress)
    set({ progress, hydrated: true })
  },

  getModuleProgress: (moduleId) =>
    get().progress.moduleProgress[moduleId] ?? emptyModuleProgress(),
}))
