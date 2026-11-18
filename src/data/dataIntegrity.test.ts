import { describe, expect, it } from 'vitest'
import {
  COMPOUND_CARBONS,
  LAB_MODULES,
  PUZZLE_ID_REMAP,
  QUIZ_BANK,
  REMOVED_PUZZLE_IDS,
  SAMPLE_SAVED_PROGRESS,
  collectDuplicateIds,
  compounds,
  listCarbonMismatches,
  listUnreachablePuzzles,
  parseWhyNotKey,
  puzzles,
  reactions,
  whyNot,
} from './validateData'

describe('organic data integrity', () => {
  it('1. has no duplicate compound, reaction, or puzzle ids', () => {
    const compoundIds = Object.keys(compounds)
    const reactionIds = reactions.map((r) => r.id)
    const puzzleIds = puzzles.map((p) => p.id)

    expect(collectDuplicateIds(compoundIds), 'duplicate compounds').toEqual([])
    expect(collectDuplicateIds(reactionIds), 'duplicate reactions').toEqual([])
    expect(collectDuplicateIds(puzzleIds), 'duplicate puzzles').toEqual([])

    // Record key must match compound.id
    const keyMismatches = compoundIds.filter((id) => compounds[id]?.id !== id)
    expect(keyMismatches, 'compound record key ≠ id').toEqual([])
  })

  it('2. every puzzle target is reachable from its start', () => {
    expect(listUnreachablePuzzles()).toEqual([])
  })

  it('3. reaction product carbons match reactant + documented ΔC', () => {
    expect(listCarbonMismatches()).toEqual([])
  })

  it('4. every content item has a level tag', () => {
    const labMissing = LAB_MODULES.filter((m) => !m.levels?.length).map((m) => m.id)
    const quizMissing = QUIZ_BANK.filter((q) => !q.levels?.length).map((q) => q.id)
    const puzzleMissing = puzzles
      .filter((p) => !p.levels || p.levels.length === 0)
      .map((p) => p.id)

    expect(labMissing, 'lab modules missing levels').toEqual([])
    expect(quizMissing, 'quiz items missing levels').toEqual([])
    expect(puzzleMissing, 'puzzles missing levels').toEqual([])
  })

  it('5. all references resolve (compounds, reactions, whyNot)', () => {
    const missingCompoundOnReaction: string[] = []
    for (const r of reactions) {
      if (!compounds[r.from]) missingCompoundOnReaction.push(`${r.id} from=${r.from}`)
      if (!compounds[r.to]) missingCompoundOnReaction.push(`${r.id} to=${r.to}`)
    }
    expect(missingCompoundOnReaction, 'reaction endpoints').toEqual([])

    const missingOnPuzzle: string[] = []
    for (const p of puzzles) {
      if (!compounds[p.startId]) missingOnPuzzle.push(`${p.id} start=${p.startId}`)
      if (!compounds[p.targetId]) missingOnPuzzle.push(`${p.id} target=${p.targetId}`)
      for (const rid of p.allowedReactionIds ?? []) {
        if (!reactions.some((r) => r.id === rid)) {
          missingOnPuzzle.push(`${p.id} allowedReaction=${rid}`)
        }
      }
    }
    expect(missingOnPuzzle, 'puzzle refs').toEqual([])

    const carbonsMissing = Object.keys(compounds).filter((id) => COMPOUND_CARBONS[id] === undefined)
    expect(carbonsMissing, 'COMPOUND_CARBONS coverage').toEqual([])

    const whyNotBroken: string[] = []
    for (const key of Object.keys(whyNot)) {
      const { compoundId, reagentKey } = parseWhyNotKey(key)
      if (!compounds[compoundId]) whyNotBroken.push(`missing compound in whyNot key: ${key}`)
      if (!reagentKey) whyNotBroken.push(`whyNot key missing reagent part: ${key}`)
      if (!whyNot[key]?.trim()) whyNotBroken.push(`empty whyNot entry: ${key}`)
    }
    expect(whyNotBroken, 'whyNot').toEqual([])
  })

  it('6. saved-progress keys do not point at removed/missing puzzles or reactions', () => {
    const livePuzzles = new Set(puzzles.map((p) => p.id))
    const liveReactions = new Set(reactions.map((r) => r.id))
    const removed = new Set(REMOVED_PUZZLE_IDS)

    const badPuzzles: string[] = []
    for (const id of SAMPLE_SAVED_PROGRESS.puzzleIds) {
      const remapped = PUZZLE_ID_REMAP[id]
      const resolved = remapped ?? id
      if (removed.has(id) && !remapped) {
        badPuzzles.push(`${id} is listed as removed with no remap`)
        continue
      }
      if (!livePuzzles.has(resolved)) {
        badPuzzles.push(`${id} → ${resolved} not in live puzzles`)
      }
    }

    const badReactions: string[] = []
    for (const id of SAMPLE_SAVED_PROGRESS.reactionIds) {
      if (!liveReactions.has(id)) badReactions.push(id)
    }

    expect(badPuzzles, 'progress puzzle ids').toEqual([])
    expect(badReactions, 'progress reaction ids').toEqual([])
  })
})
