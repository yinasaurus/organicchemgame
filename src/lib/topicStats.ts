import type { TopicId } from '../data/types'

const KEY = 'synthesis-route-topic-stats'

export type TopicStats = {
  attempts: number
  correct: number
  hintsUsed: number
  lastSeen: number | null
}

type Store = Partial<Record<TopicId, TopicStats>>

function empty(): TopicStats {
  return { attempts: 0, correct: 0, hintsUsed: 0, lastSeen: null }
}

export function loadTopicStats(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Store
  } catch {
    return {}
  }
}

function save(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store))
  } catch {
    /* ignore */
  }
}

export function getTopicStats(topic: TopicId): TopicStats {
  return loadTopicStats()[topic] ?? empty()
}

export function recordTopicAttempt(topic: TopicId, correct: boolean) {
  const store = loadTopicStats()
  const cur = store[topic] ?? empty()
  store[topic] = {
    ...cur,
    attempts: cur.attempts + 1,
    correct: cur.correct + (correct ? 1 : 0),
    lastSeen: Date.now(),
  }
  save(store)
}

export function recordTopicHint(topic: TopicId) {
  const store = loadTopicStats()
  const cur = store[topic] ?? empty()
  store[topic] = {
    ...cur,
    hintsUsed: cur.hintsUsed + 1,
    lastSeen: Date.now(),
  }
  save(store)
}

export function recordTopicSeen(topic: TopicId) {
  const store = loadTopicStats()
  const cur = store[topic] ?? empty()
  store[topic] = { ...cur, lastSeen: Date.now() }
  save(store)
}

/** Topics with enough attempts and low accuracy */
export function getWeakTopics(
  topics: TopicId[],
  minAttempts = 2,
  maxAccuracy = 0.5,
): Array<{ topic: TopicId; stats: TopicStats; accuracy: number }> {
  const out: Array<{ topic: TopicId; stats: TopicStats; accuracy: number }> = []
  for (const topic of topics) {
    const stats = getTopicStats(topic)
    if (stats.attempts < minAttempts) continue
    const accuracy = stats.correct / stats.attempts
    if (accuracy < maxAccuracy) out.push({ topic, stats, accuracy })
  }
  return out.sort((a, b) => a.accuracy - b.accuracy)
}
