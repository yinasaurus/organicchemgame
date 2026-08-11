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

export interface Compound {
  id: string
  name: string
  formula: string
  functionalGroup: FunctionalGroup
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
}
