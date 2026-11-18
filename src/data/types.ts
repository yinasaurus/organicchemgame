export type FunctionalGroup =
  | 'alkane'
  | 'alkene'
  | 'haloalkane'
  | 'alcohol'
  | 'aldehyde'
  | 'ketone'
  | 'carboxylicAcid'
  | 'acylChloride'
  | 'ester'
  | 'amine'
  | 'nitrile'
  | 'arene'
  | 'amide'
  | 'diol'
  | 'aminoAcid'

export type AlcoholClass = 'primary' | 'secondary' | 'tertiary'

export type AnimationType =
  | 'reflux'
  | 'oxidationColorChange'
  | 'reduction'
  | 'uvHalogenation'
  | 'pipetteAdd'
  | 'esterify'
  | 'titrate'
  | 'none'

export type TopicId =
  | 'alkanes'
  | 'alkenes'
  | 'halogenoalkanes'
  | 'alcohols'
  | 'carbonyls'
  | 'carboxylicAcids'
  | 'arenes'
  | 'amines'
  | 'aminoAcids'
  | 'mixed'

export type GameMode = 'practice' | 'exam' | 'spaced'

export type Difficulty = 'easy' | 'medium' | 'hard'

/** forward = classic start→target; reverse = decompose complex→simple; stepLimit = finish within maxMoves */
export type PuzzleKind = 'forward' | 'reverse' | 'stepLimit'

/** Content syllabus tag — O-level / A-level H2 / shared */
export type SyllabusLevel = 'O' | 'A' | 'both'

/** Home / content filter (Both = show everything) */
export type ContentLevelFilter = 'O' | 'A' | 'both'

export interface Compound {
  id: string
  name: string
  formula: string
  /** Explicit carbon count for validation (CN⁻ +1 C, etc.) */
  carbons: number
  functionalGroup: FunctionalGroup
  level: SyllabusLevel
  alcoholClass?: AlcoholClass
  reactiveSite?: string
}

export interface Reaction {
  id: string
  from: string
  to: string
  reagent: string
  conditions: string
  reactionType: string
  animation: AnimationType
  mechanismNote: string
  reagentCategory: string
  topics: TopicId[]
  level: SyllabusLevel
  /**
   * Documented change in carbon count (product − reactant).
   * If omitted, validators infer: KCN/CN → +1, otherwise 0.
   */
  carbonDelta?: number
}

export interface Puzzle {
  id: string
  title: string
  topic: TopicId
  startId: string
  targetId: string
  optimalMoves: number
  description: string
  difficulty: Difficulty
  kind: PuzzleKind
  level: SyllabusLevel
  /** Seconds for exam mode; ignored in practice */
  examSeconds?: number
  /** Hard cap on moves (stepLimit puzzles). Fail if exceeded. */
  maxMoves?: number
  /** If set, only these reaction ids may be used (forces a specific route) */
  allowedReactionIds?: string[]
}

export interface FeedbackResult {
  correct: boolean
  message: string
  reaction?: Reaction
  nextCompoundId?: string
  /** True when the step reaches the target via a longer-than-shortest route */
  suboptimal?: boolean
}

/** Whether content with `itemLevel` should show for the chosen home filter */
export function matchesLevelFilter(
  itemLevel: SyllabusLevel,
  filter: ContentLevelFilter,
): boolean {
  if (filter === 'both') return true
  if (filter === 'O') return itemLevel === 'O' || itemLevel === 'both'
  return itemLevel === 'A' || itemLevel === 'both'
}
