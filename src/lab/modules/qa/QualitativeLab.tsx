import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDroppable,
  useDraggable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { NotebookPanel } from '../../NotebookPanel'
import { HazardBadge } from '../../shared/HazardBadge'
import { LabChrome } from '../../shared/LabChrome'
import { ObservationCoach } from '../../shared/ObservationCoach'
import { ObservationLog } from '../../shared/ObservationLog'
import { TestTube } from '../../shared/TestTube'
import { useLabStore } from '../../labStore'
import { CATION_PROFILES, QA_NOTES, type BaseReagent, type CationId } from './qaData'
import { useQaStore } from './qaStore'

const REAGENTS: Array<{
  id: BaseReagent
  label: string
  color: string
  hazard: 'corrosive' | 'irritant'
}> = [
  { id: 'NaOH', label: 'NaOH(aq)', color: '#93c5fd', hazard: 'corrosive' },
  { id: 'NH3', label: 'aq. NH₃', color: '#a5b4fc', hazard: 'irritant' },
]

function DraggableReagent({
  id,
  label,
  color,
  hazard,
}: {
  id: string
  label: string
  color: string
  hazard: 'corrosive' | 'irritant'
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id })
  return (
    <button
      ref={setNodeRef}
      type="button"
      style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.4 : 1 }}
      className="flex w-full touch-none flex-col items-center gap-1 rounded-lg px-2 py-2"
      {...listeners}
      {...attributes}
    >
      <span
        className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--chalk-dim)] font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-teal)]"
        style={{ borderColor: color }}
      >
        💧
      </span>
      <span className="font-[family-name:var(--font-ui)] text-[11px] text-[var(--chalk-dim)]">{label}</span>
      <HazardBadge kind={hazard} />
    </button>
  )
}

function TubeDrop({ children }: { children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'qa-tube' })
  return (
    <div
      ref={setNodeRef}
      className={`rounded-3xl p-3 transition ${isOver ? 'bg-[var(--teal-soft)]/60 ring-4 ring-[var(--teal)]/30' : ''}`}
    >
      {children}
    </div>
  )
}

export function QualitativeLab() {
  const finishAttempt = useLabStore((s) => s.finishAttempt)
  const setNotebookOpen = useLabStore((s) => s.setNotebookOpen)
  const notebookOpen = useLabStore((s) => s.notebookOpen)
  const setMascotMood = useLabStore((s) => s.setMascotMood)

  const unknown = useQaStore((s) => s.unknown)
  const tube = useQaStore((s) => s.tube)
  const observations = useQaStore((s) => s.observations)
  const guess = useQaStore((s) => s.guess)
  const feedback = useQaStore((s) => s.feedback)
  const addDrops = useQaStore((s) => s.addDrops)
  const warmTube = useQaStore((s) => s.warmTube)
  const setGuess = useQaStore((s) => s.setGuess)
  const reset = useQaStore((s) => s.reset)
  const getPrecipitate = useQaStore((s) => s.getPrecipitate)
  const buildCheckPayload = useQaStore((s) => s.buildCheckPayload)

  const [dragging, setDragging] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 8 } }),
  )

  useEffect(() => {
    reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const ppt = getPrecipitate()
  const liquid =
    ppt?.dissolved && ppt.color !== 'transparent'
      ? ppt.color
      : unknown.id === 'Cu2+'
        ? 'rgba(147, 197, 253, 0.45)'
        : unknown.id === 'Fe3+'
          ? 'rgba(253, 186, 116, 0.35)'
          : 'rgba(200, 230, 245, 0.5)'

  function onDragEnd(e: DragEndEvent) {
    setDragging(null)
    if (e.over?.id !== 'qa-tube') return
    const id = String(e.active.id) as BaseReagent
    if (id === 'NaOH' || id === 'NH3') {
      addDrops(id, 2)
      setMascotMood('think')
    }
  }

  function checkAnswer() {
    if (!guess) {
      setMascotMood('curious')
      useQaStore.setState({ feedback: 'Pick which cation you think it is first!' })
      return
    }
    const payload = buildCheckPayload()
    finishAttempt({
      moduleId: 'cations',
      moduleTitle: 'Cation Tests (QA)',
      correct: payload.correct,
      studentSummary: payload.studentSummary,
      expectedSummary: payload.expectedSummary,
      observations,
      details: payload.details,
      xpEarned: payload.correct ? 35 : 8,
      tip: payload.tip,
    })
    reset()
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e: DragStartEvent) => setDragging(String(e.active.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragging(null)}
    >
      <LabChrome
        title="cation tests"
        subtitle="NaOH / aq. NH₃ · ppt + excess"
        mood="qa"
        rightSlot={
          <button type="button" onClick={() => setNotebookOpen(true)} className="chalk-btn-ghost">
            notebook
          </button>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[150px_1fr]">
          <aside className="chalk-dashed flex flex-col gap-2 p-3">
            <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-dim)]">shelf</p>
            {REAGENTS.map((r) => (
              <DraggableReagent key={r.id} {...r} />
            ))}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => addDrops(tube.reagent ?? 'NaOH', 1)}
                className="min-h-9 flex-1 rounded-lg border border-[var(--chalk-dim)] font-[family-name:var(--font-ui)] text-[11px] text-[var(--chalk-teal)]"
              >
                +1 drop
              </button>
              <button
                type="button"
                onClick={() => addDrops(tube.reagent ?? 'NaOH', 4)}
                className="min-h-9 flex-1 rounded-lg border border-[var(--chalk-amber)] font-[family-name:var(--font-ui)] text-[11px] text-[var(--chalk-amber)]"
              >
                excess
              </button>
            </div>
            <button type="button" onClick={warmTube} className="chalk-btn-ghost text-left">
              warm gently
            </button>
            <button type="button" onClick={reset} className="chalk-btn-ghost text-left">
              new unknown
            </button>
          </aside>

          <div className="space-y-4">
            <div className="chalk-panel relative flex min-h-[16rem] flex-wrap items-center justify-center gap-8 px-4 py-8">
              <div className="absolute right-3 top-3 max-w-[10rem]">
                <div className="relative rounded-sm bg-[var(--chalk-amber)] px-3 py-2 font-[family-name:var(--font-chalk)] text-[12px] text-[var(--sticky-ink)] shadow-md rotate-[3deg]">
                  <span className="absolute -top-2 left-3 h-3 w-3 rounded-full bg-[var(--sticky-pin)]" />
                  {feedback ?? 'few drops, then excess — watch the ppt'}
                </div>
              </div>
              <TubeDrop>
                <TestTube
                  label="unknown (aq)"
                  liquidColor={liquid}
                  precipitate={ppt}
                  bubbling={tube.warmed && unknown.id === 'NH4+'}
                  highlight={Boolean(dragging)}
                />
              </TubeDrop>
              <div className="max-w-xs text-center font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
                <p className="font-[family-name:var(--font-chalk)] text-[var(--chalk-teal)]">
                  stage: {tube.stage}
                </p>
                <p className="mt-1 text-xs">
                  {tube.reagent ?? 'none'} · {tube.drops} drops
                </p>
              </div>
            </div>

            <ObservationLog entries={observations} />

            <ObservationCoach
              draftHint={observations.at(-1)?.observation ?? ''}
              context={`Cation QA unknown. Tube stage: ${tube.stage}. Reagent: ${tube.reagent ?? 'none'}. Drops: ${tube.drops}. Student may write informal notes; coach into SEAB ppt/excess style. Do not reveal the cation identity.`}
            />

            <section className="chalk-panel p-4">
              <p className="font-[family-name:var(--font-chalk)] text-[13px] text-[var(--chalk-coral)]">
                conclusion
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-chalk)] text-[19px] text-[var(--chalk-white)]">
                which cation is in the unknown?
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CATION_PROFILES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setGuess(c.id as CationId)}
                    className="chalk-opt text-center"
                    data-selected={guess === c.id}
                  >
                    {c.formula}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <button type="button" onClick={checkAnswer} className="chalk-btn-check">
                  check
                </button>
              </div>
            </section>
          </div>
        </div>
      </LabChrome>

      <NotebookPanel
        open={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        notes={QA_NOTES}
        title="Cation test notes"
      />

      <DragOverlay dropAnimation={null}>
        {dragging ? (
          <div className="rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-lg ring-2 ring-[var(--teal)]">
            {dragging}(aq)
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
