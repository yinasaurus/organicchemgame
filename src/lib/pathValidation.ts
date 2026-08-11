import {
  compounds,
  getWrongAnswerFeedback,
  reactions,
  reagents,
} from '../data/reactions'
import type { FeedbackResult, FunctionalGroup, Reaction } from '../data/types'

/** Reactions that transform `fromId` with an exact reagent label match */
export function findReactionsFrom(fromId: string): Reaction[] {
  return reactions.filter((r) => r.from === fromId)
}

export function findReaction(fromId: string, reagentLabel: string): Reaction | undefined {
  return reactions.find((r) => r.from === fromId && r.reagent === reagentLabel)
}

/**
 * BFS shortest path length between two compounds in the reaction graph.
 * Returns Infinity if unreachable.
 */
export function shortestPathLength(startId: string, targetId: string): number {
  if (startId === targetId) return 0
  const queue: Array<{ id: string; dist: number }> = [{ id: startId, dist: 0 }]
  const seen = new Set<string>([startId])

  while (queue.length > 0) {
    const { id, dist } = queue.shift()!
    for (const edge of findReactionsFrom(id)) {
      if (seen.has(edge.to)) continue
      if (edge.to === targetId) return dist + 1
      seen.add(edge.to)
      queue.push({ id: edge.to, dist: dist + 1 })
    }
  }
  return Number.POSITIVE_INFINITY
}

function isOnShortestPath(currentId: string, nextId: string, targetId: string): boolean {
  if (nextId === targetId) return true
  const before = shortestPathLength(currentId, targetId)
  const after = shortestPathLength(nextId, targetId)
  if (!Number.isFinite(before) || !Number.isFinite(after)) return false
  return before === after + 1
}

function detourFeedback(match: Reaction, _currentId: string, targetId: string): string {
  const target = compounds[targetId]
  const product = compounds[match.to]

  if (
    match.reagent.includes('KOH') &&
    match.reagent.includes('ethanol') &&
    (target?.functionalGroup === 'alcohol' ||
      target?.functionalGroup === 'aldehyde' ||
      target?.functionalGroup === 'carboxylicAcid')
  ) {
    return 'Ethanolic KOH eliminates to an alkene — that leaves the shortest route to an alcohol/carbonyl/acid. Use NaOH(aq), heat under reflux for substitution instead.'
  }

  if (
    match.reagent.includes('NaOH(aq)') &&
    match.reagent.includes('reflux') &&
    target?.functionalGroup === 'alkene'
  ) {
    return 'Aqueous NaOH gives substitution (→ alcohol), not the alkene. For elimination use KOH / ethanol, heat.'
  }

  if (match.reactionType === 'acid-base' && target?.functionalGroup === 'aminoAcid') {
    return `${match.reagent} does change the amino acid form (→ ${product?.name ?? 'another form'}), but that is not the shortest step toward the target. Pick the reagent that goes directly to the required form.`
  }

  return `${match.reagent} does work on this compound (→ ${product?.name ?? 'a product'}), but it is not on a shortest route to ${target?.name ?? 'the target'}. Choose a more direct step.`
}

function deadEndFeedback(match: Reaction): string {
  if (match.reagent.includes('KOH') && match.reagent.includes('ethanol')) {
    return 'Ethanolic KOH causes elimination (→ alkene). Aqueous NaOH gives substitution (→ alcohol). That alkene cannot reach your target from here.'
  }
  if (match.reagent.includes('NaOH(aq)') && match.reagent.includes('reflux')) {
    return 'Aqueous NaOH under reflux gives an alcohol via substitution — that product cannot reach your target. Check whether you need elimination or a different functional-group change.'
  }
  return `${match.reagent} does convert this compound, but that product cannot reach the target. Choose a different route.`
}

export type ValidateOptions = {
  allowedReactionIds?: string[]
}

/**
 * A step is valid if:
 * 1. There is a reaction from current compound with that reagent
 * 2. Optional allowlist includes the reaction
 * 3. The product lies on a shortest path to the target (no pedagogically wrong detours)
 */
export function validateReagentStep(
  currentId: string,
  targetId: string,
  reagentLabel: string,
  options?: ValidateOptions,
): FeedbackResult {
  const match = findReaction(currentId, reagentLabel)

  if (!match) {
    return {
      correct: false,
      message: getWrongAnswerFeedback(currentId, reagentLabel),
    }
  }

  if (options?.allowedReactionIds && !options.allowedReactionIds.includes(match.id)) {
    return {
      correct: false,
      message: `This puzzle wants a specific route. ${match.reagent} is a real reaction, but not the pathway asked for here — re-read the puzzle title/description.`,
      reaction: match,
    }
  }

  if (match.to === targetId) {
    return {
      correct: true,
      message: match.mechanismNote,
      reaction: match,
      nextCompoundId: match.to,
    }
  }

  const remaining = shortestPathLength(match.to, targetId)
  if (!Number.isFinite(remaining)) {
    return {
      correct: false,
      message: deadEndFeedback(match),
      reaction: match,
    }
  }

  if (!isOnShortestPath(currentId, match.to, targetId)) {
    return {
      correct: false,
      message: detourFeedback(match, currentId, targetId),
      reaction: match,
    }
  }

  return {
    correct: true,
    message: match.mechanismNote,
    reaction: match,
    nextCompoundId: match.to,
  }
}

export function getHintCategory(
  currentId: string,
  targetId: string,
  options?: ValidateOptions,
): string | null {
  const optionsRx = findReactionsFrom(currentId).filter((r) => {
    if (options?.allowedReactionIds && !options.allowedReactionIds.includes(r.id)) {
      return false
    }
    return isOnShortestPath(currentId, r.to, targetId)
  })
  if (optionsRx.length === 0) return null
  optionsRx.sort(
    (a, b) =>
      shortestPathLength(a.to, targetId) - shortestPathLength(b.to, targetId),
  )
  return optionsRx[0].reagentCategory
}

/** Reconstruct one shortest reaction path (for mark-scheme reveal). */
export function findShortestPath(
  startId: string,
  targetId: string,
  options?: ValidateOptions,
): Reaction[] {
  if (startId === targetId) return []
  const allow = options?.allowedReactionIds
    ? new Set(options.allowedReactionIds)
    : null

  const queue: string[] = [startId]
  const prev = new Map<string, { from: string; reaction: Reaction }>()
  const seen = new Set<string>([startId])

  while (queue.length > 0) {
    const id = queue.shift()!
    for (const edge of findReactionsFrom(id)) {
      if (allow && !allow.has(edge.id)) continue
      if (seen.has(edge.to)) continue
      seen.add(edge.to)
      prev.set(edge.to, { from: id, reaction: edge })
      if (edge.to === targetId) {
        const path: Reaction[] = []
        let cur = targetId
        while (cur !== startId) {
          const step = prev.get(cur)
          if (!step) return path.reverse()
          path.push(step.reaction)
          cur = step.from
        }
        return path.reverse()
      }
      queue.push(edge.to)
    }
  }
  return []
}

/** Distractors students commonly try — kept on the "relevant" shelf for teaching. */
const FG_DISTRACTORS: Partial<Record<FunctionalGroup, string[]>> = {
  alcohol: [
    'NaOH(aq), heat under reflux',
    'KOH / ethanol, heat',
    'NaBH₄',
    'Na₂Cr₂O₇ / H⁺, heat and distill',
    'Na₂Cr₂O₇ / H⁺, heat under reflux',
  ],
  haloalkane: [
    'NaOH(aq)',
    'NaOH(aq), heat under reflux',
    'KOH / ethanol, heat',
    'KCN / ethanol, heat under reflux',
    'Na₂Cr₂O₇ / H⁺, heat under reflux',
    'NH₃ (excess) / ethanol, heat in sealed tube',
  ],
  alkene: [
    'HBr',
    'Br₂ in CCl₄',
    'KMnO₄(aq), cold, dilute',
    'KMnO₄ / H⁺, heat under reflux',
    'NaOH(aq), heat under reflux',
    'H₂O(g) / H₃PO₄, heat',
  ],
  alkane: ['Br₂ / UV light', 'HBr', 'NaOH(aq), heat under reflux'],
  aldehyde: [
    'Na₂Cr₂O₇ / H⁺, heat under reflux',
    'NaBH₄',
    'Na₂Cr₂O₇ / H⁺, heat and distill',
  ],
  ketone: ['Na₂Cr₂O₇ / H⁺, heat under reflux', 'NaBH₄', 'KMnO₄ / H⁺, heat under reflux'],
  carboxylicAcid: [
    'PCl₅',
    'CH₃CH₂OH / H₂SO₄ catalyst, heat',
    'NH₃',
    'NaBH₄',
  ],
  acylChloride: ['CH₃CH₂OH', 'NH₃', 'CH₃CH₂OH / H₂SO₄ catalyst, heat'],
  nitrile: ['H₂O / H⁺, heat under reflux', 'LiAlH₄ in dry ether, then H₃O⁺', 'NaBH₄'],
  arene: [
    'conc. HNO₃ / conc. H₂SO₄, 55 °C',
    'KMnO₄ / H⁺, heat under reflux',
    'HBr',
  ],
  amine: ['NaOH(aq), heat under reflux', 'HCl(aq)'],
  aminoAcid: [
    'HCl(aq)',
    'NaOH(aq)',
    'CH₃CH₂OH / H₂SO₄ catalyst, heat',
    'condensation (heat; eliminate H₂O)',
  ],
  ester: ['H₂O / H⁺, heat under reflux', 'NaBH₄'],
  amide: ['H₂O / H⁺, heat under reflux'],
  diol: ['Na₂Cr₂O₇ / H⁺, heat under reflux', 'NaBH₄'],
}

/** Labels useful to show on a filtered shelf for this compound. */
export function getRelevantReagentLabels(compoundId: string): Set<string> {
  const labels = new Set<string>()
  for (const r of findReactionsFrom(compoundId)) labels.add(r.reagent)
  const fg = compounds[compoundId]?.functionalGroup
  if (fg) {
    for (const d of FG_DISTRACTORS[fg] ?? []) labels.add(d)
  }
  for (const r of reagents) {
    if (labels.has(r.label)) labels.add(r.label)
  }
  return labels
}
