import { useState } from 'react'
import { getCompound } from '../data/reactions'
import { findShortestPath } from '../lib/pathValidation'
import { useGameStore } from '../state/gameStore'
import { MoleculeSvg } from './MoleculeSvg'

export function RouteSummary() {
  const puzzle = useGameStore((s) => s.puzzle)
  const route = useGameStore((s) => s.route)
  const moves = useGameStore((s) => s.moves)
  const score = useGameStore((s) => s.score)
  const hintsUsed = useGameStore((s) => s.hintsUsed)
  const mode = useGameStore((s) => s.mode)
  const timedOut = useGameStore((s) => s.timedOut)
  const stepLimitFailed = useGameStore((s) => s.stepLimitFailed)
  const startPuzzle = useGameStore((s) => s.startPuzzle)
  const setScreen = useGameStore((s) => s.setScreen)
  const resetToTopics = useGameStore((s) => s.resetToTopics)

  const [copied, setCopied] = useState(false)

  if (!puzzle) return null
  const activePuzzle = puzzle

  const efficient = !timedOut && !stepLimitFailed && moves <= activePuzzle.optimalMoves
  const examStyle = mode === 'exam'
  const modelPath = findShortestPath(activePuzzle.startId, activePuzzle.targetId, {
    allowedReactionIds: activePuzzle.allowedReactionIds,
  })
  const showModel =
    timedOut || stepLimitFailed || examStyle || !efficient || route.length === 0

  async function copyNotes() {
    const steps =
      route.length > 0
        ? route
        : modelPath.map((r) => ({
            fromId: r.from,
            toId: r.to,
            reagent: r.reagent,
            reactionType: r.reactionType,
            mechanismNote: r.mechanismNote,
          }))
    const text = [
      `Synthesis Route — ${activePuzzle.title}`,
      `${getCompound(activePuzzle.startId).name} → ${getCompound(activePuzzle.targetId).name}`,
      '',
      ...steps.map(
        (s, i) =>
          `(${i + 1}) ${getCompound(s.fromId).name} → ${getCompound(s.toId).name}\n    ${s.reagent}\n    ${s.mechanismNote}`,
      ),
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-2xl flex-col px-4 py-8">
      <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-wider text-[var(--accent)]">
        {timedOut
          ? 'Time expired'
          : stepLimitFailed
            ? 'Step limit failed'
            : examStyle
              ? 'Mark scheme'
              : 'Route complete'}
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[var(--ink)]">{puzzle.title}</h1>
      <p className="mt-2 text-sm text-[var(--ink-muted)]">
        {timedOut || stepLimitFailed ? 'Partial route recorded · ' : null}
        {moves} move{moves === 1 ? '' : 's'}
        {!timedOut && !stepLimitFailed && efficient
          ? ' · optimal!'
          : ` · optimal ${puzzle.optimalMoves}`}
        {mode !== 'exam' ? ` · ${hintsUsed} hint${hintsUsed === 1 ? '' : 's'}` : null}
        {' · '}
        score {score}
      </p>

      {examStyle && (
        <div className="mt-4 rounded-xl border border-[var(--glass-edge)] bg-white/80 px-4 py-3 text-left text-sm text-[var(--ink)]">
          <p className="font-semibold">Outline a synthesis route</p>
          <p className="mt-1 text-[var(--ink-muted)]">
            Convert <em>{getCompound(puzzle.startId).name}</em> to{' '}
            <em>{getCompound(puzzle.targetId).name}</em>. State reagents and conditions for each
            step.
          </p>
        </div>
      )}

      <h2 className="mt-8 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
        Your route
      </h2>
      <ol className="mt-3 flex flex-col gap-4">
        {route.length === 0 && (
          <li className="rounded-2xl border border-dashed border-[var(--glass-edge)] px-4 py-6 text-sm text-[var(--ink-muted)]">
            No steps completed. Study the model answer, then retry.
          </li>
        )}
        {route.map((step, i) => (
          <li
            key={`${step.fromId}-${i}`}
            className="rounded-2xl border border-[var(--glass-edge)] bg-[var(--glass)] p-4"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                {examStyle ? `(${i + 1})` : `Step ${i + 1}`} · {step.reactionType}
              </span>
            </div>
            {examStyle ? (
              <div className="text-left text-sm leading-relaxed text-[var(--ink)]">
                <p>
                  <strong>{getCompound(step.fromId).name}</strong>
                  {' → '}
                  <strong>{getCompound(step.toId).name}</strong>
                </p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  Reagents/conditions: {step.reagent}
                </p>
                <p className="mt-2 text-xs text-[var(--ink-muted)]">{step.mechanismNote}</p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex-1 text-center">
                    <MoleculeSvg compoundId={step.fromId} className="mx-auto h-14 w-full" />
                    <p className="mt-1 text-xs font-medium">{getCompound(step.fromId).name}</p>
                  </div>
                  <div className="shrink-0 text-center">
                    <p className="max-w-[7rem] font-[family-name:var(--font-mono)] text-[10px] leading-tight text-[var(--ink-muted)]">
                      {step.reagent}
                    </p>
                    <p className="text-lg text-[var(--accent)]">→</p>
                  </div>
                  <div className="flex-1 text-center">
                    <MoleculeSvg compoundId={step.toId} className="mx-auto h-14 w-full" />
                    <p className="mt-1 text-xs font-medium">{getCompound(step.toId).name}</p>
                  </div>
                </div>
                <p className="mt-3 text-left text-xs leading-snug text-[var(--ink-muted)]">
                  {step.mechanismNote}
                </p>
              </>
            )}
          </li>
        ))}
      </ol>

      {showModel && modelPath.length > 0 && (
        <>
          <h2 className="mt-8 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Model answer (one optimal path)
          </h2>
          <ol className="mt-3 flex flex-col gap-2">
            {modelPath.map((step, i) => (
              <li
                key={step.id}
                className="rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-soft)]/40 px-4 py-3 text-left text-sm"
              >
                <p className="font-medium text-[var(--ink)]">
                  ({i + 1}) {getCompound(step.from).name} → {getCompound(step.to).name}
                </p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  {step.reagent}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">{step.mechanismNote}</p>
              </li>
            ))}
          </ol>
        </>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void copyNotes()}
          className="min-h-11 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--accent)]"
        >
          {copied ? 'Copied!' : 'Copy notes'}
        </button>
        <button
          type="button"
          onClick={() => startPuzzle(puzzle.id)}
          className="min-h-11 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Retry puzzle
        </button>
        <button
          type="button"
          onClick={() => setScreen('puzzleSelect')}
          className="min-h-11 rounded-xl border border-[var(--glass-edge)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--ink)]"
        >
          More puzzles
        </button>
        <button
          type="button"
          onClick={resetToTopics}
          className="min-h-11 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--accent)]"
        >
          Topics
        </button>
      </div>
    </div>
  )
}
