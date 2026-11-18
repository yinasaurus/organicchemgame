import { compounds, reactions } from './reactions'
import { puzzles } from './puzzles'
import { COMPOUND_CARBONS } from './compoundCarbons'
import { whyNot, parseWhyNotKey } from './whyNot'
import {
  PUZZLE_ID_REMAP,
  REMOVED_PUZZLE_IDS,
  SAMPLE_SAVED_PROGRESS,
} from './progressCompat'
import { LAB_MODULES } from '../lab/labStore'
import { QUIZ_BANK } from '../lab/challenge/quizBank'
import { shortestPathLength, findReactionsFrom } from '../lib/pathValidation'
import type { Reaction } from './types'

/** Documented ΔC: explicit carbonDelta, else KCN/CN → +1, else 0 */
export function documentedCarbonDelta(r: Reaction): number {
  if (typeof r.carbonDelta === 'number') return r.carbonDelta
  if (/KCN|\bCN\b|CN⁻|CN-/.test(r.reagent)) return 1
  return 0
}

export function collectDuplicateIds(ids: string[]): string[] {
  const seen = new Set<string>()
  const dupes = new Set<string>()
  for (const id of ids) {
    if (seen.has(id)) dupes.add(id)
    seen.add(id)
  }
  return [...dupes].sort()
}

/** BFS using only allowedReactionIds when provided */
export function pathLengthConstrained(
  startId: string,
  targetId: string,
  allowedReactionIds?: string[],
): number {
  if (startId === targetId) return 0
  const allow = allowedReactionIds ? new Set(allowedReactionIds) : null
  const queue: Array<{ id: string; dist: number }> = [{ id: startId, dist: 0 }]
  const seen = new Set<string>([startId])

  while (queue.length > 0) {
    const { id, dist } = queue.shift()!
    for (const edge of findReactionsFrom(id)) {
      if (allow && !allow.has(edge.id)) continue
      if (seen.has(edge.to)) continue
      if (edge.to === targetId) return dist + 1
      seen.add(edge.to)
      queue.push({ id: edge.to, dist: dist + 1 })
    }
  }
  return Number.POSITIVE_INFINITY
}

export function listUnreachablePuzzles(): string[] {
  return puzzles
    .filter((p) => !Number.isFinite(pathLengthConstrained(p.startId, p.targetId, p.allowedReactionIds)))
    .map((p) => `${p.id} (${p.startId} → ${p.targetId})`)
}

export function listCarbonMismatches(): string[] {
  const out: string[] = []
  for (const r of reactions) {
    const from = compounds[r.from]
    const to = compounds[r.to]
    if (!from || !to) continue
    const delta = documentedCarbonDelta(r)
    const expected = from.carbons + delta
    if (to.carbons !== expected) {
      out.push(
        `${r.id}: ${r.from}(${from.carbons}) + Δ${delta} → expected ${expected} C, got ${r.to}(${to.carbons}) [${r.reagent}]`,
      )
    }
  }
  return out
}

export {
  compounds,
  reactions,
  puzzles,
  COMPOUND_CARBONS,
  whyNot,
  parseWhyNotKey,
  LAB_MODULES,
  QUIZ_BANK,
  SAMPLE_SAVED_PROGRESS,
  REMOVED_PUZZLE_IDS,
  PUZZLE_ID_REMAP,
  shortestPathLength,
}
