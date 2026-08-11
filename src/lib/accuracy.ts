const KEY = 'synthesis-route-accuracy'

export type AccuracyMap = Record<
  string,
  { correct: number; wrong: number; lastWrongAt?: number }
>

function load(): AccuracyMap {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as AccuracyMap) : {}
  } catch {
    return {}
  }
}

function save(map: AccuracyMap) {
  localStorage.setItem(KEY, JSON.stringify(map))
}

export function recordAttempt(reactionId: string, correct: boolean) {
  const map = load()
  const entry = map[reactionId] ?? { correct: 0, wrong: 0 }
  if (correct) {
    entry.correct += 1
  } else {
    entry.wrong += 1
    entry.lastWrongAt = Date.now()
  }
  map[reactionId] = entry
  save(map)
}

/** Higher score = needs more revision */
export function weaknessScore(reactionId: string): number {
  const entry = load()[reactionId]
  if (!entry) return 0
  const total = entry.correct + entry.wrong
  if (total === 0) return 0
  const errorRate = entry.wrong / total
  const recency = entry.lastWrongAt
    ? Math.max(0, 1 - (Date.now() - entry.lastWrongAt) / (1000 * 60 * 60 * 24 * 14))
    : 0
  return errorRate * 2 + recency + entry.wrong * 0.15
}

export function getWeakReactionIds(limit = 12): string[] {
  const map = load()
  return Object.keys(map)
    .filter((id) => (map[id]?.wrong ?? 0) > 0)
    .sort((a, b) => weaknessScore(b) - weaknessScore(a))
    .slice(0, limit)
}

export function getAccuracySummary(): { attempts: number; wrong: number; accuracyPct: number } {
  const map = load()
  let correct = 0
  let wrong = 0
  for (const entry of Object.values(map)) {
    correct += entry.correct
    wrong += entry.wrong
  }
  const attempts = correct + wrong
  return {
    attempts,
    wrong,
    accuracyPct: attempts === 0 ? 100 : Math.round((correct / attempts) * 100),
  }
}
