import { useCallback, useMemo } from 'react'
import { useProgressStore, type RecordAttemptInput } from './progressStore'
import {
  fromProgressLevel,
  toProgressLevel,
  type ModuleProgressEntry,
  type ProgressLevel,
  type StudentProgress,
} from './types'

export type UseProgressResult = {
  /** Full persisted object */
  progress: StudentProgress
  hydrated: boolean
  studentId: string
  level: ProgressLevel | null
  /** UI-friendly lowercase level */
  examLevel: 'n' | 'o' | 'a' | null
  xp: number
  streak: number
  lastPlayedDate: string
  setLevel: (level: ProgressLevel | null) => void
  /** Prefer this from LevelSelect */
  setExamLevel: (level: 'n' | 'o' | 'a' | null) => void
  recordAttempt: (input: RecordAttemptInput) => void
  resetProgress: () => Promise<void>
  getModuleProgress: (moduleId: string) => ModuleProgressEntry
  moduleProgress: StudentProgress['moduleProgress']
}

/**
 * Single entry point for student progress.
 * Modules must use this (or the store it wraps) — never localStorage directly.
 * Swapping to Supabase later = change storage adapter only.
 */
export function useProgress(): UseProgressResult {
  const progress = useProgressStore((s) => s.progress)
  const hydrated = useProgressStore((s) => s.hydrated)
  const setLevel = useProgressStore((s) => s.setLevel)
  const recordAttempt = useProgressStore((s) => s.recordAttempt)
  const resetProgress = useProgressStore((s) => s.resetProgress)
  const getModuleProgress = useProgressStore((s) => s.getModuleProgress)

  const setExamLevel = useCallback(
    (level: 'n' | 'o' | 'a' | null) => {
      setLevel(level ? toProgressLevel(level) : null)
    },
    [setLevel],
  )

  return useMemo(
    () => ({
      progress,
      hydrated,
      studentId: progress.studentId,
      level: progress.level,
      examLevel: fromProgressLevel(progress.level),
      xp: progress.xp,
      streak: progress.streak,
      lastPlayedDate: progress.lastPlayedDate,
      setLevel,
      setExamLevel,
      recordAttempt,
      resetProgress,
      getModuleProgress,
      moduleProgress: progress.moduleProgress,
    }),
    [
      progress,
      hydrated,
      setLevel,
      setExamLevel,
      recordAttempt,
      resetProgress,
      getModuleProgress,
    ],
  )
}
