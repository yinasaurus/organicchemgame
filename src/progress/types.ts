/** Canonical student progress — backend-ready shape */

export type ProgressLevel = 'N' | 'O' | 'A'

export type MistakeEntry = {
  questionId: string
  studentAnswer: string
  correctAnswer: string
  timestamp: string
}

export type ModuleProgressEntry = {
  attempts: number
  correct: number
  lastAttemptDate: string
  mistakeLog: MistakeEntry[]
}

export type StudentProgress = {
  studentId: string
  level: ProgressLevel | null
  xp: number
  streak: number
  lastPlayedDate: string
  moduleProgress: Record<string, ModuleProgressEntry>
}

export const PROGRESS_STORAGE_KEY = 'chemlab_progress'
export const MISTAKE_LOG_CAP = 50

/** Meaningful writes only — debounce window for storage adapter */
export const PROGRESS_SAVE_DEBOUNCE_MS = 400

export function createStudentId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `stu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

export function todayISODate(): string {
  return new Date().toISOString().slice(0, 10)
}

export function createFreshProgress(): StudentProgress {
  return {
    studentId: createStudentId(),
    level: null,
    xp: 0,
    streak: 0,
    lastPlayedDate: '',
    moduleProgress: {},
  }
}

export function emptyModuleProgress(): ModuleProgressEntry {
  return {
    attempts: 0,
    correct: 0,
    lastAttemptDate: '',
    mistakeLog: [],
  }
}

/** Map UI exam level ↔ persisted ProgressLevel */
export function toProgressLevel(level: 'n' | 'o' | 'a'): ProgressLevel {
  return level.toUpperCase() as ProgressLevel
}

export function fromProgressLevel(level: ProgressLevel | null): 'n' | 'o' | 'a' | null {
  if (level === 'N') return 'n'
  if (level === 'O') return 'o'
  if (level === 'A') return 'a'
  return null
}

function yesterdayISODate(from = todayISODate()): string {
  const d = new Date(`${from}T12:00:00`)
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

/**
 * Streak rules (Duolingo-ish):
 * - Incorrect attempt → streak 0
 * - Correct, same calendar day → keep streak (min 1)
 * - Correct, consecutive day → streak + 1
 * - Correct after a gap → streak = 1
 */
export function computeNextStreak(
  current: StudentProgress,
  correct: boolean,
  today = todayISODate(),
): number {
  if (!correct) return 0
  const last = current.lastPlayedDate.slice(0, 10)
  if (!last) return 1
  if (last === today) return Math.max(1, current.streak)
  if (last === yesterdayISODate(today)) return current.streak + 1
  return 1
}

export function capMistakeLog(log: MistakeEntry[], cap = MISTAKE_LOG_CAP): MistakeEntry[] {
  if (log.length <= cap) return log
  return log.slice(log.length - cap)
}

/** Soft-validate / migrate unknown JSON into StudentProgress */
export function normalizeProgress(raw: unknown): StudentProgress {
  const fresh = createFreshProgress()
  if (!raw || typeof raw !== 'object') return fresh
  const o = raw as Record<string, unknown>

  const levelRaw = o.level
  let level: ProgressLevel | null = null
  if (levelRaw === 'N' || levelRaw === 'O' || levelRaw === 'A') level = levelRaw
  // migrate old lowercase from chem-buddy-lab-progress-v2
  if (levelRaw === 'n') level = 'N'
  if (levelRaw === 'o') level = 'O'
  if (levelRaw === 'a') level = 'A'

  const moduleProgress: Record<string, ModuleProgressEntry> = {}
  if (o.moduleProgress && typeof o.moduleProgress === 'object') {
    for (const [id, entry] of Object.entries(o.moduleProgress as Record<string, unknown>)) {
      if (!entry || typeof entry !== 'object') continue
      const e = entry as Record<string, unknown>
      const mistakes = Array.isArray(e.mistakeLog)
        ? (e.mistakeLog as MistakeEntry[]).filter(
            (m) => m && typeof m.questionId === 'string' && typeof m.timestamp === 'string',
          )
        : []
      moduleProgress[id] = {
        attempts: Number(e.attempts) || 0,
        correct: Number(e.correct) || 0,
        lastAttemptDate: typeof e.lastAttemptDate === 'string' ? e.lastAttemptDate : '',
        mistakeLog: capMistakeLog(mistakes),
      }
    }
  }

  return {
    studentId: typeof o.studentId === 'string' && o.studentId ? o.studentId : fresh.studentId,
    level,
    xp: typeof o.xp === 'number' && o.xp >= 0 ? o.xp : 0,
    streak: typeof o.streak === 'number' && o.streak >= 0 ? o.streak : 0,
    lastPlayedDate: typeof o.lastPlayedDate === 'string' ? o.lastPlayedDate : '',
    moduleProgress,
  }
}
