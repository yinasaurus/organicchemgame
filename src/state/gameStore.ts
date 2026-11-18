import { create } from 'zustand'
import { compounds, getCompound, puzzles, reactions } from '../data/reactions'
import type { AnimationType, GameMode, Puzzle, Reaction } from '../data/types'
import { getWeakReactionIds, recordAttempt } from '../lib/accuracy'
import { getHintCategory, validateReagentStep } from '../lib/pathValidation'
import {
  getTopicStats,
  recordTopicAttempt,
  recordTopicHint,
  recordTopicSeen,
} from '../lib/topicStats'
import { syncHashFromUi } from '../routing/useHashRoutes'

export type Screen = 'topics' | 'puzzleSelect' | 'play' | 'summary'
export type ShelfMode = 'relevant' | 'all'

export interface RouteStep {
  fromId: string
  toId: string
  reagent: string
  reactionType: string
  mechanismNote: string
}

export interface FeedbackState {
  kind: 'success' | 'error' | 'hint' | 'info'
  message: string
}

interface PendingSuccess {
  token: number
  nextId: string
  reaction: Reaction
  newRoute: RouteStep[]
  newMoves: number
  newStreak: number
  newScore: number
  reached: boolean
  stepLimitFailed: boolean
  suboptimal: boolean
  message: string
}

interface ProgressPersist {
  score: number
  streak: number
  bestStreak: number
  puzzlesCompleted: number
}

interface SettingsPersist {
  animationsEnabled: boolean
  mechanismView: boolean
  shelfMode: ShelfMode
  howToSeen: boolean
}

interface GameState {
  screen: Screen
  selectedTopic: Puzzle['topic'] | 'all' | 'spaced'
  mode: GameMode
  animationsEnabled: boolean
  mechanismView: boolean
  shelfMode: ShelfMode
  howToOpen: boolean
  puzzle: Puzzle | null
  currentId: string | null
  moves: number
  hintsUsed: number
  streak: number
  bestStreak: number
  score: number
  puzzlesCompleted: number
  route: RouteStep[]
  feedback: FeedbackState | null
  /** Last reagent that produced an error toast (for AI coach hints) */
  lastTriedReagent: string | null
  shaking: boolean
  hoveredReagent: string | null
  formulaMode: 'skeletal' | 'displayed' | 'structural'
  activeAnimation: AnimationType | null
  animationReagent: string | null
  pendingSuccess: PendingSuccess | null
  lastReactionType: string | null
  lastMechanismNote: string | null
  examEndsAt: number | null
  timedOut: boolean
  stepLimitFailed: boolean
  animationToken: number

  setScreen: (screen: Screen) => void
  setMode: (mode: GameMode) => void
  setAnimationsEnabled: (on: boolean) => void
  setMechanismView: (on: boolean) => void
  setShelfMode: (mode: ShelfMode) => void
  setHowToOpen: (open: boolean) => void
  dismissHowTo: () => void
  selectTopic: (topic: Puzzle['topic'] | 'all' | 'spaced') => void
  startPuzzle: (puzzleId: string) => void
  applyReagent: (reagentLabel: string) => void
  completeAnimation: (token?: number) => void
  useHint: () => void
  setHoveredReagent: (label: string | null) => void
  setFormulaMode: (mode: GameState['formulaMode']) => void
  clearFeedback: () => void
  failExamTimeout: () => void
  leavePuzzle: () => void
  resetToTopics: () => void
}

function clearAnimationFields() {
  return {
    activeAnimation: null as AnimationType | null,
    animationReagent: null as string | null,
    pendingSuccess: null as PendingSuccess | null,
  }
}

const SETTINGS_KEY = 'synthesis-route-settings'
const PROGRESS_KEY = 'synthesis-route-progress'

/** @deprecated use getTopicStats — kept name for call sites during migration */
export function getTopicMastery(topic: string): number {
  const s = getTopicStats(topic as import('../data/types').TopicId)
  if (s.attempts === 0) return -1
  return Math.round((s.correct / s.attempts) * 100)
}

function loadSettings(): SettingsPersist {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) {
      return {
        animationsEnabled: true,
        mechanismView: true,
        shelfMode: 'relevant',
        howToSeen: false,
      }
    }
    const parsed = JSON.parse(raw) as Partial<SettingsPersist>
    return {
      animationsEnabled: parsed.animationsEnabled ?? true,
      mechanismView: parsed.mechanismView ?? true,
      shelfMode: parsed.shelfMode ?? 'relevant',
      howToSeen: parsed.howToSeen ?? false,
    }
  } catch {
    return {
      animationsEnabled: true,
      mechanismView: true,
      shelfMode: 'relevant',
      howToSeen: false,
    }
  }
}

function saveSettings(partial: Partial<SettingsPersist>) {
  const cur = loadSettings()
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...cur, ...partial }))
}

function loadProgress(): ProgressPersist {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    if (!raw) return { score: 0, streak: 0, bestStreak: 0, puzzlesCompleted: 0 }
    return JSON.parse(raw) as ProgressPersist
  } catch {
    return { score: 0, streak: 0, bestStreak: 0, puzzlesCompleted: 0 }
  }
}

function saveProgress(p: ProgressPersist) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p))
}

const initialSettings = loadSettings()
const initialProgress = loadProgress()

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'topics',
  selectedTopic: 'all',
  mode: 'practice',
  animationsEnabled: initialSettings.animationsEnabled,
  mechanismView: initialSettings.mechanismView,
  shelfMode: initialSettings.shelfMode,
  howToOpen: !initialSettings.howToSeen,
  puzzle: null,
  currentId: null,
  moves: 0,
  hintsUsed: 0,
  streak: initialProgress.streak,
  bestStreak: initialProgress.bestStreak,
  score: initialProgress.score,
  puzzlesCompleted: initialProgress.puzzlesCompleted,
  route: [],
  feedback: null,
  lastTriedReagent: null,
  shaking: false,
  hoveredReagent: null,
  formulaMode: 'skeletal',
  activeAnimation: null,
  animationReagent: null,
  pendingSuccess: null,
  lastReactionType: null,
  lastMechanismNote: null,
  examEndsAt: null,
  timedOut: false,
  stepLimitFailed: false,
  animationToken: 0,

  setScreen: (screen) => set({ screen }),
  setMode: (mode) => set({ mode }),

  setAnimationsEnabled: (on) => {
    saveSettings({ animationsEnabled: on })
    set({ animationsEnabled: on })
  },

  setMechanismView: (on) => {
    saveSettings({ mechanismView: on })
    set({ mechanismView: on })
  },

  setShelfMode: (mode) => {
    saveSettings({ shelfMode: mode })
    set({ shelfMode: mode })
  },

  setHowToOpen: (open) => set({ howToOpen: open }),

  dismissHowTo: () => {
    saveSettings({ howToSeen: true })
    set({ howToOpen: false })
  },

  selectTopic: (topic) => set({ selectedTopic: topic, screen: 'puzzleSelect' }),

  startPuzzle: (puzzleId) => {
    const puzzle = puzzles.find((p) => p.id === puzzleId)
    if (!puzzle) return
    const { mode } = get()
    const examEndsAt =
      mode === 'exam' ? Date.now() + (puzzle.examSeconds ?? 90) * 1000 : null
    recordTopicSeen(puzzle.topic)
    syncHashFromUi({ name: 'organicPuzzle', puzzleId: puzzle.id })
    set({
      puzzle,
      currentId: puzzle.startId,
      moves: 0,
      hintsUsed: 0,
      route: [],
      feedback: {
        kind: 'info',
        message:
          mode === 'exam'
            ? `Exam mode: convert ${getCompound(puzzle.startId).name} → ${getCompound(puzzle.targetId).name}. No hints. Clock is running.`
            : `Convert ${getCompound(puzzle.startId).name} → ${getCompound(puzzle.targetId).name}. Tap a reagent or drag it onto the molecule.`,
      },
      shaking: false,
      ...clearAnimationFields(),
      lastReactionType: null,
      lastMechanismNote: null,
      examEndsAt,
      timedOut: false,
      stepLimitFailed: false,
      animationToken: get().animationToken + 1,
      screen: 'play',
    })
  },

  applyReagent: (reagentLabel) => {
    const state = get()
    const { puzzle, currentId, moves, streak, score, hintsUsed, route, mode, pendingSuccess } =
      state
    if (!puzzle || !currentId || pendingSuccess) return
    if (currentId === puzzle.targetId) return
    if (state.timedOut || state.screen !== 'play') return
    if (mode === 'exam' && state.examEndsAt && Date.now() > state.examEndsAt) {
      get().failExamTimeout()
      return
    }

    const pathOpts = { allowedReactionIds: puzzle.allowedReactionIds }
    const result = validateReagentStep(currentId, puzzle.targetId, reagentLabel, pathOpts)

    if (!result.correct || !result.nextCompoundId || !result.reaction) {
      const attempted = reactions.find(
        (r) => r.from === currentId && r.reagent === reagentLabel,
      )
      if (attempted) recordAttempt(attempted.id, false)
      else recordAttempt(`${currentId}::${reagentLabel}`, false)

      const newStreak = 0
      saveProgress({
        score: get().score,
        streak: newStreak,
        bestStreak: get().bestStreak,
        puzzlesCompleted: get().puzzlesCompleted,
      })

      set({
        feedback: { kind: 'error', message: result.message },
        lastTriedReagent: reagentLabel,
        shaking: true,
        streak: newStreak,
      })
      recordTopicAttempt(puzzle.topic, false)
      window.setTimeout(() => set({ shaking: false }), 500)
      return
    }

    const reaction = result.reaction
    recordAttempt(reaction.id, true)

    const nextId = result.nextCompoundId
    const newRoute: RouteStep[] = [
      ...route,
      {
        fromId: currentId,
        toId: nextId,
        reagent: reaction.reagent,
        reactionType: reaction.reactionType,
        mechanismNote: reaction.mechanismNote,
      },
    ]
    const newMoves = moves + 1
    const reached = nextId === puzzle.targetId
    const newStreak = streak + 1
    let newScore = score + 10 + Math.min(newStreak, 5) * 2
    const max = puzzle.maxMoves
    const stepLimitFailed =
      Boolean(max != null && newMoves >= max && !reached)

    if (reached) {
      const efficiency = Math.max(0, puzzle.optimalMoves + 2 - newMoves)
      const hintPenalty = mode === 'exam' ? 0 : hintsUsed * 5
      newScore += 20 + efficiency * 5 - hintPenalty
      if (mode === 'exam' && state.examEndsAt) {
        const remaining = Math.max(0, state.examEndsAt - Date.now())
        newScore += Math.floor(remaining / 5000)
      }
    }

    const token = state.animationToken + 1
    const pending: PendingSuccess = {
      token,
      nextId,
      reaction,
      newRoute,
      newMoves,
      newStreak,
      newScore: Math.max(0, newScore),
      reached,
      stepLimitFailed,
      suboptimal: Boolean(result.suboptimal),
      message: stepLimitFailed
        ? `Step limit reached (${max}). You are not at the target yet — study the model answer.`
        : reached
          ? `Target reached! ${result.message}`
          : result.message,
    }

    set({
      animationToken: token,
      activeAnimation: reaction.animation,
      animationReagent: reaction.reagent,
      pendingSuccess: pending,
      feedback: null,
    })
  },

  completeAnimation: (token) => {
    const { pendingSuccess, puzzle, bestStreak, puzzlesCompleted, timedOut, screen } = get()
    if (timedOut || screen !== 'play') {
      set(clearAnimationFields())
      return
    }
    if (!pendingSuccess || !puzzle) {
      set(clearAnimationFields())
      return
    }
    if (token !== undefined && token !== pendingSuccess.token) {
      return
    }

    const nextBest = Math.max(bestStreak, pendingSuccess.newStreak)
    const completed = pendingSuccess.reached ? puzzlesCompleted + 1 : puzzlesCompleted

    saveProgress({
      score: pendingSuccess.newScore,
      streak: pendingSuccess.newStreak,
      bestStreak: nextBest,
      puzzlesCompleted: completed,
    })

    if (pendingSuccess.reached) {
      recordTopicAttempt(puzzle.topic, true)
      set({
        currentId: pendingSuccess.nextId,
        moves: pendingSuccess.newMoves,
        streak: pendingSuccess.newStreak,
        bestStreak: nextBest,
        score: pendingSuccess.newScore,
        puzzlesCompleted: completed,
        route: pendingSuccess.newRoute,
        feedback: { kind: 'success', message: pendingSuccess.message },
        lastReactionType: pendingSuccess.reaction.reactionType,
        lastMechanismNote: pendingSuccess.reaction.mechanismNote,
        ...clearAnimationFields(),
        examEndsAt: null,
        timedOut: false,
        stepLimitFailed: false,
        screen: 'summary',
      })
      return
    }

    if (pendingSuccess.stepLimitFailed) {
      recordTopicAttempt(puzzle.topic, false)
      set({
        currentId: pendingSuccess.nextId,
        moves: pendingSuccess.newMoves,
        streak: 0,
        bestStreak: nextBest,
        score: pendingSuccess.newScore,
        route: pendingSuccess.newRoute,
        feedback: { kind: 'error', message: pendingSuccess.message },
        lastReactionType: pendingSuccess.reaction.reactionType,
        lastMechanismNote: pendingSuccess.reaction.mechanismNote,
        ...clearAnimationFields(),
        examEndsAt: null,
        stepLimitFailed: true,
        screen: 'summary',
      })
      return
    }

    set({
      currentId: pendingSuccess.nextId,
      moves: pendingSuccess.newMoves,
      streak: pendingSuccess.newStreak,
      bestStreak: nextBest,
      score: pendingSuccess.newScore,
      route: pendingSuccess.newRoute,
      feedback: {
        kind: pendingSuccess.suboptimal ? 'info' : 'success',
        message: pendingSuccess.message,
      },
      lastReactionType: pendingSuccess.reaction.reactionType,
      lastMechanismNote: pendingSuccess.reaction.mechanismNote,
      ...clearAnimationFields(),
    })
  },

  useHint: () => {
    const { puzzle, currentId, hintsUsed, score, mode } = get()
    if (!puzzle || !currentId) return
    if (mode === 'exam') {
      set({
        feedback: {
          kind: 'info',
          message: 'Hints are disabled in Exam mode — think like the paper.',
        },
      })
      return
    }
    const category = getHintCategory(currentId, puzzle.targetId, {
      allowedReactionIds: puzzle.allowedReactionIds,
    })
    if (!category) {
      set({ feedback: { kind: 'info', message: 'No hint available for this step.' } })
      return
    }
    const cost = mode === 'practice' ? 0 : 5
    recordTopicHint(puzzle.topic)
    set({
      hintsUsed: hintsUsed + 1,
      score: Math.max(0, score - cost),
      feedback: {
        kind: 'hint',
        message:
          mode === 'practice'
            ? `Hint: you need a ${category}.`
            : `Hint (−5 pts): you need a ${category}.`,
      },
    })
  },

  setHoveredReagent: (label) => set({ hoveredReagent: label }),
  setFormulaMode: (mode) => set({ formulaMode: mode }),
  clearFeedback: () => set({ feedback: null }),

  failExamTimeout: () => {
    const { puzzle, route } = get()
    if (!puzzle) return
    set({
      timedOut: true,
      examEndsAt: null,
      feedback: {
        kind: 'error',
        message: 'Time up. Compare your route with the model answer below.',
      },
      screen: 'summary',
      route,
      animationToken: get().animationToken + 1,
      ...clearAnimationFields(),
    })
  },

  leavePuzzle: () => {
    set({
      screen: 'puzzleSelect',
      animationToken: get().animationToken + 1,
      ...clearAnimationFields(),
      examEndsAt: null,
      timedOut: false,
      stepLimitFailed: false,
      feedback: null,
      lastReactionType: null,
      lastMechanismNote: null,
    })
  },

  resetToTopics: () =>
    set({
      screen: 'topics',
      puzzle: null,
      currentId: null,
      feedback: null,
      route: [],
      animationToken: get().animationToken + 1,
      ...clearAnimationFields(),
      examEndsAt: null,
      timedOut: false,
      stepLimitFailed: false,
      lastReactionType: null,
      lastMechanismNote: null,
    }),
}))

export function listPuzzlesForTopic(topic: Puzzle['topic'] | 'all' | 'spaced') {
  if (topic === 'all') return puzzles
  if (topic === 'spaced') {
    const weakIds = new Set(getWeakReactionIds(20))
    if (weakIds.size === 0) {
      return puzzles.filter((p) => p.topic === 'mixed' || p.topic === 'alcohols').slice(0, 6)
    }
    const related = puzzles.filter((p) => {
      const edges = reactions.filter(
        (r) =>
          weakIds.has(r.id) &&
          (r.from === p.startId ||
            r.to === p.targetId ||
            shortestInvolves(p.startId, p.targetId, weakIds)),
      )
      return edges.length > 0
    })
    return related.length > 0 ? related : puzzles.slice(0, 6)
  }
  return puzzles.filter((p) => p.topic === topic)
}

function shortestInvolves(
  startId: string,
  targetId: string,
  weakIds: Set<string>,
): boolean {
  return reactions.some(
    (r) =>
      weakIds.has(r.id) &&
      (r.from === startId || r.to === targetId || r.from === targetId || r.to === startId),
  )
}

export { compounds, puzzles }
