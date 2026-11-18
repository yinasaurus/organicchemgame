import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { getCompound, reagents } from '../data/reactions'
import { topicTips } from '../data/topicTips'
import { buildReportErrorUrl } from '../lib/reportError'
import { syncHashFromUi } from '../routing/useHashRoutes'
import { useGameStore } from '../state/gameStore'
import { ExamTimer } from './ExamTimer'
import { FeedbackToast } from './FeedbackToast'
import { MechanismView } from './MechanismView'
import { MoleculeCanvas } from './MoleculeCanvas'
import { ReagentBottlePreview } from './ReagentBottle'
import { ReagentShelf } from './ReagentShelf'

export function GameBoard() {
  const puzzle = useGameStore((s) => s.puzzle)
  const currentId = useGameStore((s) => s.currentId)
  const moves = useGameStore((s) => s.moves)
  const score = useGameStore((s) => s.score)
  const streak = useGameStore((s) => s.streak)
  const mode = useGameStore((s) => s.mode)
  const formulaMode = useGameStore((s) => s.formulaMode)
  const setFormulaMode = useGameStore((s) => s.setFormulaMode)
  const useHint = useGameStore((s) => s.useHint)
  const applyReagent = useGameStore((s) => s.applyReagent)
  const leavePuzzle = useGameStore((s) => s.leavePuzzle)
  const animationsEnabled = useGameStore((s) => s.animationsEnabled)
  const setAnimationsEnabled = useGameStore((s) => s.setAnimationsEnabled)
  const mechanismView = useGameStore((s) => s.mechanismView)
  const setMechanismView = useGameStore((s) => s.setMechanismView)
  const lastReactionType = useGameStore((s) => s.lastReactionType)
  const lastMechanismNote = useGameStore((s) => s.lastMechanismNote)
  const activeAnimation = useGameStore((s) => s.activeAnimation)

  const [selectedLabel, setSelectedLabel] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
  )

  if (!puzzle || !currentId) return null

  const target = getCompound(puzzle.targetId)
  const tip = topicTips[puzzle.topic]
  const dragging = reagents.find((r) => r.id === draggingId)
  const kindLabel =
    puzzle.kind === 'reverse'
      ? 'Reverse / decompose'
      : puzzle.kind === 'stepLimit'
        ? `Max ${puzzle.maxMoves ?? puzzle.optimalMoves} steps`
        : 'Forward synthesis'
  const diffLabel = puzzle.difficulty ? ` · ${puzzle.difficulty}` : ''

  function apply(label: string) {
    if (activeAnimation) return
    applyReagent(label)
    setSelectedLabel(null)
  }

  function onDragStart(event: DragStartEvent) {
    setDraggingId(String(event.active.id))
  }

  function onDragEnd(event: DragEndEvent) {
    setDraggingId(null)
    if (activeAnimation) return
    const { over, active } = event
    if (!over || over.id !== 'molecule-drop') return
    const label = active.data.current?.reagentLabel as string | undefined
    if (label) apply(label)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDraggingId(null)}
    >
      <div className="flex min-h-svh flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--glass-edge)] bg-white/60 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                leavePuzzle()
                syncHashFromUi({ name: 'organic' })
              }}
              className="min-h-11 text-sm font-medium text-[var(--accent)]"
            >
              ← Exit
            </button>
            <div>
              <h1 className="text-sm font-semibold text-[var(--ink)] sm:text-base">
                {puzzle.title}
              </h1>
              <p className="text-[11px] text-[var(--ink-muted)]">
                {kindLabel}
                {diffLabel}
                {' · '}
                Level {puzzle.level}
                {' · '}
                Optimal: {puzzle.optimalMoves} step{puzzle.optimalMoves === 1 ? '' : 's'}
                {puzzle.maxMoves != null ? ` · limit ${puzzle.maxMoves}` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] sm:text-sm">
            <a
              href={buildReportErrorUrl(puzzle, { currentCompoundId: currentId })}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center text-xs font-medium text-[var(--ink-muted)] underline-offset-2 hover:text-[var(--accent)] hover:underline"
            >
              Report an error
            </a>
            <ExamTimer />
            <span>
              Moves <strong className="text-[var(--ink)]">{moves}</strong>
              {puzzle.maxMoves != null ? `/${puzzle.maxMoves}` : ''}
            </span>
            <span>
              Score <strong className="text-[var(--ink)]">{score}</strong>
            </span>
            <span>
              Streak <strong className="text-[var(--ink)]">{streak}</strong>
            </span>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-3 px-4 py-4">
          {tip && mode !== 'exam' && (
            <p className="mx-auto w-full max-w-4xl rounded-lg bg-[var(--accent-soft)]/70 px-3 py-2 text-left text-xs text-[var(--accent)]">
              <strong>Topic tip:</strong> {tip.tip}
            </p>
          )}
          {puzzle.kind === 'reverse' && (
            <p className="mx-auto w-full max-w-4xl rounded-lg border border-[var(--warn)]/30 bg-[var(--warn-soft)] px-3 py-2 text-left text-xs text-[var(--warn)]">
              Reverse / decompose: start from the more complex structure and convert it into the
              simpler target (hydrolysis, reduction, etc.).
            </p>
          )}
          {puzzle.kind === 'stepLimit' && (
            <p className="mx-auto w-full max-w-4xl rounded-lg border border-[var(--warn)]/30 bg-[var(--warn-soft)] px-3 py-2 text-left text-xs text-[var(--warn)]">
              Step challenge: finish in at most {puzzle.maxMoves ?? puzzle.optimalMoves} move
              {(puzzle.maxMoves ?? puzzle.optimalMoves) === 1 ? '' : 's'}.
            </p>
          )}

          <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <div className="flex gap-1 rounded-lg border border-[var(--glass-edge)] bg-white/70 p-1 text-xs">
                {(['skeletal', 'displayed', 'structural'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setFormulaMode(m)}
                    className={`min-h-9 rounded-md px-2.5 capitalize ${
                      formulaMode === m
                        ? 'bg-[var(--accent)] font-medium text-white'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {mode !== 'exam' && (
                <button
                  type="button"
                  onClick={() => setMechanismView(!mechanismView)}
                  className={`min-h-9 rounded-lg border px-3 text-xs ${
                    mechanismView
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--glass-edge)] bg-white/70 text-[var(--ink-muted)]'
                  }`}
                >
                  Mechanism {mechanismView ? 'on' : 'off'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setAnimationsEnabled(!animationsEnabled)}
                className="min-h-9 rounded-lg border border-[var(--glass-edge)] bg-white/70 px-3 text-xs text-[var(--ink-muted)]"
              >
                Anim {animationsEnabled ? 'on' : 'off'}
              </button>
            </div>
            <button
              type="button"
              onClick={useHint}
              disabled={mode === 'exam'}
              className="min-h-11 rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] px-4 text-sm font-medium text-[var(--warn)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {mode === 'exam'
                ? 'No hints (exam)'
                : mode === 'practice'
                  ? 'Show hint'
                  : 'Show hint (−5)'}
            </button>
          </div>

          <div className="mx-auto grid w-full max-w-4xl gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
            <MoleculeCanvas
              compoundId={currentId}
              label={puzzle.kind === 'reverse' ? 'Start (complex)' : 'Current'}
              droppable
              highlight
              showAnimation
              selectedReagent={selectedLabel}
              onActivate={() => {
                if (selectedLabel) apply(selectedLabel)
              }}
            />
            <div className="hidden text-2xl text-[var(--ink-muted)] md:block" aria-hidden>
              →
            </div>
            <MoleculeCanvas
              compoundId={target.id}
              label={puzzle.kind === 'reverse' ? 'Target (simpler)' : 'Target'}
            />
          </div>

          <FeedbackToast />

          {mechanismView && mode !== 'exam' && (
            <MechanismView
              reactionType={lastReactionType}
              mechanismNote={lastMechanismNote}
            />
          )}
        </div>

        <ReagentShelf
          selectedLabel={selectedLabel}
          onSelect={(label) =>
            setSelectedLabel((prev) => (prev === label ? null : label))
          }
        />
      </div>

      <DragOverlay dropAnimation={null}>
        {dragging ? (
          <ReagentBottlePreview shortLabel={dragging.shortLabel} color={dragging.color} />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
