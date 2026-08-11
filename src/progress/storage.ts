import {
  PROGRESS_STORAGE_KEY,
  createFreshProgress,
  normalizeProgress,
  type StudentProgress,
} from './types'

/**
 * Storage adapter — swap `localProgressStorage` for a Supabase (or other)
 * implementation later without changing game / module code.
 */
export interface ProgressStorage {
  load(): Promise<StudentProgress>
  save(progress: StudentProgress): Promise<void>
  clear(): Promise<void>
}

const LEGACY_KEY = 'chem-buddy-lab-progress-v2'

function readLocal(key: string): unknown | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

function migrateLegacyIfNeeded(): StudentProgress | null {
  const legacy = readLocal(LEGACY_KEY)
  if (!legacy || typeof legacy !== 'object') return null
  const L = legacy as Record<string, unknown>
  const base = createFreshProgress()
  const level =
    L.examLevel === 'n' || L.examLevel === 'N'
      ? 'N'
      : L.examLevel === 'o' || L.examLevel === 'O'
        ? 'O'
        : L.examLevel === 'a' || L.examLevel === 'A'
          ? 'A'
          : null
  return normalizeProgress({
    ...base,
    xp: typeof L.xp === 'number' ? L.xp : 0,
    streak: typeof L.streak === 'number' ? L.streak : 0,
    level,
  })
}

/** Default adapter: localStorage under `chemlab_progress` */
export const localProgressStorage: ProgressStorage = {
  async load() {
    const existing = readLocal(PROGRESS_STORAGE_KEY)
    if (existing) return normalizeProgress(existing)

    const migrated = migrateLegacyIfNeeded()
    if (migrated) {
      await localProgressStorage.save(migrated)
      try {
        localStorage.removeItem(LEGACY_KEY)
      } catch {
        /* ignore */
      }
      return migrated
    }

    const fresh = createFreshProgress()
    await localProgressStorage.save(fresh)
    return fresh
  },

  async save(progress) {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress))
    } catch {
      /* quota / private mode — ignore */
    }
  },

  async clear() {
    try {
      localStorage.removeItem(PROGRESS_STORAGE_KEY)
      localStorage.removeItem(LEGACY_KEY)
    } catch {
      /* ignore */
    }
  },
}

/** Mutable pointer so tests / future backends can inject another adapter */
let activeStorage: ProgressStorage = localProgressStorage

export function getProgressStorage(): ProgressStorage {
  return activeStorage
}

export function setProgressStorage(storage: ProgressStorage) {
  activeStorage = storage
}
