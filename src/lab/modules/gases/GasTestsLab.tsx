import { useState } from 'react'
import type { ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { NotebookPanel } from '../../NotebookPanel'
import { LabChrome } from '../../shared/LabChrome'
import { ObservationLog } from '../../shared/ObservationLog'
import { TestTube } from '../../shared/TestTube'
import { useLabStore } from '../../labStore'
import { GASES, GAS_NOTES, TEST_METHODS, type TestMethodId } from './gasData'
import { useGasStore } from './gasStore'

function DraggableTest({ id, label, emoji }: { id: string; label: string; emoji: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id })
  return (
    <button
      ref={setNodeRef}
      type="button"
      style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.35 : 1 }}
      className="flex w-full touch-none items-center gap-2 chalk-dashed px-3 py-2 text-left font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-white)]"
      {...listeners}
      {...attributes}
    >
      <span className="text-lg">{emoji}</span>
      {label}
    </button>
  )
}

function MouthDrop({ children }: { children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'gas-mouth' })
  return (
    <div
      ref={setNodeRef}
      className={`relative rounded-3xl p-2 ${isOver ? 'ring-4 ring-[var(--coral)]/40' : ''}`}
    >
      {children}
      <p className="mt-1 text-center text-[10px] font-semibold text-[var(--ink-muted)]">
        Drop test at tube mouth
      </p>
    </div>
  )
}

export function GasTestsLab() {
  const finishAttempt = useLabStore((s) => s.finishAttempt)
  const notebookOpen = useLabStore((s) => s.notebookOpen)
  const setNotebookOpen = useLabStore((s) => s.setNotebookOpen)
  const setMascotMood = useLabStore((s) => s.setMascotMood)

  const selectedTest = useGasStore((s) => s.selectedTest)
  const lastResultText = useGasStore((s) => s.lastResultText)
  const animation = useGasStore((s) => s.animation)
  const observations = useGasStore((s) => s.observations)
  const guess = useGasStore((s) => s.guess)
  const feedback = useGasStore((s) => s.feedback)
  const selectTest = useGasStore((s) => s.selectTest)
  const applyTest = useGasStore((s) => s.applyTest)
  const setGuess = useGasStore((s) => s.setGuess)
  const reset = useGasStore((s) => s.reset)
  const buildCheckPayload = useGasStore((s) => s.buildCheckPayload)

  const [dragging, setDragging] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 8 } }),
  )

  const liquid =
    animation === 'cloudy'
      ? 'rgba(226, 232, 240, 0.85)'
      : animation === 'decolor'
        ? 'rgba(240, 248, 255, 0.5)'
        : animation === 'blue'
          ? 'rgba(147, 197, 253, 0.4)'
          : 'rgba(200, 230, 245, 0.45)'

  function onDragEnd(e: DragEndEvent) {
    setDragging(null)
    const id = String(e.active.id) as TestMethodId
    selectTest(id)
    if (e.over?.id === 'gas-mouth') {
      useGasStore.getState().applyTest()
      setMascotMood('think')
    }
  }

  function check() {
    if (!guess) {
      useGasStore.setState({ feedback: 'Pick which gas you think it is!' })
      setMascotMood('curious')
      return
    }
    const payload = buildCheckPayload()
    finishAttempt({
      moduleId: 'gases',
      moduleTitle: 'Tests for Gases',
      correct: payload.correct,
      studentSummary: payload.studentSummary,
      expectedSummary: payload.expectedSummary,
      observations,
      details: payload.details,
      xpEarned: payload.correct ? 30 : 8,
      tip: payload.tip,
    })
    reset()
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => setDragging(String(e.active.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragging(null)}
    >
      <LabChrome
        title="tests for gases"
        subtitle="match the gas to the right test"
        mood="gases"
        rightSlot={
          <button type="button" onClick={() => setNotebookOpen(true)} className="chalk-btn-ghost">
            notebook
          </button>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[200px_1fr]">
          <aside className="chalk-dashed space-y-2 p-3">
            <h2 className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-dim)]">
              test methods
            </h2>
            {TEST_METHODS.map((t) => (
              <div key={t.id} className={selectedTest === t.id ? 'ring-2 ring-[var(--teal)] rounded-2xl' : ''}>
                <DraggableTest {...t} />
              </div>
            ))}
            <button type="button" onClick={applyTest} className="mt-2 w-full chalk-btn-check text-sm">
              apply test
            </button>
            <button type="button" onClick={reset} className="w-full chalk-btn-ghost">
              new gas
            </button>
            {feedback && (
              <p className="font-[family-name:var(--font-chalk)] text-xs text-[var(--chalk-amber)]">
                {feedback}
              </p>
            )}
          </aside>

          <div className="space-y-4">
            <div className="chalk-panel relative flex flex-wrap items-end justify-center gap-6 px-4 py-10">
              <MouthDrop>
                <TestTube label="Unknown gas" liquidColor={liquid} bubbling={animation === 'pop'} />
              </MouthDrop>

              <AnimatePresence>
                {animation === 'pop' && (
                  <motion.div
                    className="absolute top-8 text-3xl font-black text-[var(--coral)]"
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: 1.4, opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    POP!
                  </motion.div>
                )}
                {animation === 'relight' && (
                  <motion.div
                    className="absolute top-10 text-2xl"
                    animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.15, 1] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                  >
                    🔥 Splint relights
                  </motion.div>
                )}
                {animation === 'bleach' && (
                  <motion.p
                    className="absolute bottom-6 text-sm font-bold text-[var(--ink)]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Litmus → white (bleached)
                  </motion.p>
                )}
              </AnimatePresence>

              {lastResultText && (
                <p className="w-full text-center text-sm font-semibold text-[var(--teal-deep)]">
                  {lastResultText}
                </p>
              )}
            </div>

            <ObservationLog entries={observations} />

            <section className="chalk-panel p-4">
              <h2 className="font-[family-name:var(--font-chalk)] text-[19px] text-[var(--chalk-white)]">
                which gas was collected?
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {GASES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGuess(g.id)}
                    className="chalk-opt text-center"
                    data-selected={guess === g.id}
                  >
                    {g.formula}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <button type="button" onClick={check} className="chalk-btn-check">
                  check
                </button>
              </div>
            </section>
          </div>
        </div>
      </LabChrome>

      <NotebookPanel open={notebookOpen} onClose={() => setNotebookOpen(false)} notes={GAS_NOTES} title="Gas test notes" />
      <DragOverlay>
        {dragging ? <div className="rounded-xl bg-white px-3 py-2 text-xs font-bold shadow-lg">{dragging}</div> : null}
      </DragOverlay>
    </DndContext>
  )
}
