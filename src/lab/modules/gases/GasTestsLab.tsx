import { useEffect, useRef, useState } from 'react'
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
import { playGasResultSound, playLabSound } from '../../shared/labSounds'
import { useLabStore } from '../../labStore'
import { GasProbe } from './GasProbe'
import { GASES, GAS_NOTES, TEST_METHODS, type TestMethodId } from './gasData'
import { useGasStore } from './gasStore'

function TestMethodButton({
  id,
  label,
  emoji,
  tip,
  selected,
  onSelect,
}: {
  id: TestMethodId
  label: string
  emoji: string
  tip: string
  selected: boolean
  onSelect: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id })
  return (
    <div className={`group relative ${selected ? 'rounded-2xl ring-2 ring-[var(--teal)]' : ''}`}>
      <button
        ref={setNodeRef}
        type="button"
        style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.35 : 1 }}
        className="flex w-full touch-none items-center gap-2 chalk-dashed px-3 py-2 text-left font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-white)]"
        onClick={onSelect}
        {...listeners}
        {...attributes}
      >
        <span className="text-lg" aria-hidden>
          {emoji}
        </span>
        {label}
      </button>
      <div
        role="tooltip"
        className="pointer-events-none absolute left-0 top-full z-20 mt-1 w-[13.5rem] rounded-lg border border-[var(--chalk-dim)] bg-[var(--board-2)] px-3 py-2 font-[family-name:var(--font-ui)] text-[11px] leading-snug text-[var(--chalk-white)] opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-within:opacity-100 max-lg:hidden"
      >
        {tip}
      </div>
    </div>
  )
}

function MouthDrop({ children, hot }: { children: ReactNode; hot: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'gas-mouth' })
  return (
    <div
      ref={setNodeRef}
      className={`relative rounded-3xl p-2 ${isOver || hot ? 'ring-4 ring-[var(--coral)]/40' : ''}`}
    >
      {children}
      <p className="mt-1 text-center font-[family-name:var(--font-ui)] text-[10px] text-[var(--chalk-dim)]">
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
  const [probeTest, setProbeTest] = useState<TestMethodId | null>(null)
  const [probeActive, setProbeActive] = useState(false)
  const [probeOutcome, setProbeOutcome] = useState<'pop' | 'relight' | 'idle' | null>(null)
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const timers = useRef<number[]>([])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 8 } }),
  )

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const selectedMeta = TEST_METHODS.find((t) => t.id === selectedTest)

  const liquid =
    animation === 'cloudy'
      ? 'rgba(226, 232, 240, 0.85)'
      : animation === 'decolor'
        ? 'rgba(240, 248, 255, 0.5)'
        : animation === 'blue'
          ? 'rgba(147, 197, 253, 0.4)'
          : 'rgba(200, 230, 245, 0.45)'

  function clearTimers() {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }

  function runTestSequence(testId: TestMethodId) {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    clearTimers()
    selectTest(testId)
    setProbeTest(testId)
    setProbeOutcome(null)
    setProbeActive(false)
    playLabSound('approach')

    // spring in
    const t1 = window.setTimeout(() => setProbeActive(true), 40)
    // apply chemistry + SFX at contact
    const t2 = window.setTimeout(() => {
      applyTest()
      const state = useGasStore.getState()
      const anim = state.animation
      const positive = Boolean(anim) || (state.feedback?.startsWith('Positive') ?? false)
      playGasResultSound(anim, positive)
      if (anim === 'pop') setProbeOutcome('pop')
      else if (anim === 'relight') setProbeOutcome('relight')
      else setProbeOutcome('idle')
      setMascotMood(positive ? 'cheer' : 'think')
    }, 780)
    // retract probe
    const t3 = window.setTimeout(() => {
      setProbeActive(false)
    }, 2100)
    const t4 = window.setTimeout(() => {
      setProbeTest(null)
      setProbeOutcome(null)
      busyRef.current = false
      setBusy(false)
    }, 2600)
    timers.current = [t1, t2, t3, t4]
  }

  function onDragEnd(e: DragEndEvent) {
    setDragging(null)
    const id = String(e.active.id) as TestMethodId
    selectTest(id)
    playLabSound('click')
    if (e.over?.id === 'gas-mouth') {
      runTestSequence(id)
    }
  }

  function handleApply() {
    if (!selectedTest) {
      useGasStore.setState({ feedback: 'Choose a test method first.' })
      setMascotMood('curious')
      playLabSound('click')
      return
    }
    runTestSequence(selectedTest)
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
              <TestMethodButton
                key={t.id}
                {...t}
                selected={selectedTest === t.id}
                onSelect={() => {
                  selectTest(t.id)
                  playLabSound('click')
                }}
              />
            ))}
            {selectedMeta && (
              <p className="rounded-lg border border-[var(--chalk-dim)]/50 px-2 py-2 font-[family-name:var(--font-ui)] text-[11px] leading-snug text-[var(--chalk-dim)] lg:hidden">
                {selectedMeta.tip}
              </p>
            )}
            <button
              type="button"
              onClick={handleApply}
              disabled={busy}
              className="mt-2 w-full chalk-btn-check text-sm disabled:opacity-60"
            >
              {busy ? 'testing…' : 'apply test'}
            </button>
            <button
              type="button"
              onClick={() => {
                clearTimers()
                busyRef.current = false
                setBusy(false)
                setProbeTest(null)
                setProbeActive(false)
                reset()
              }}
              className="w-full chalk-btn-ghost"
            >
              new gas
            </button>
            {feedback && (
              <p className="font-[family-name:var(--font-chalk)] text-xs text-[var(--chalk-amber)]">
                {feedback}
              </p>
            )}
          </aside>

          <div className="space-y-4">
            <div className="chalk-panel relative flex min-h-[18rem] flex-wrap items-end justify-center gap-6 overflow-hidden px-4 py-10">
              {probeTest && (
                <GasProbe test={probeTest} active={probeActive} outcome={probeOutcome} />
              )}

              <MouthDrop hot={probeActive}>
                <TestTube
                  label="Unknown gas"
                  liquidColor={liquid}
                  bubbling={animation === 'pop' || probeActive}
                  highlight={probeActive}
                />
              </MouthDrop>

              <AnimatePresence>
                {animation === 'pop' && (
                  <motion.div
                    className="absolute top-8 font-[family-name:var(--font-chalk)] text-3xl text-[var(--chalk-coral)]"
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: 1.4, opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    POP!
                  </motion.div>
                )}
                {animation === 'relight' && (
                  <motion.div
                    className="absolute top-10 font-[family-name:var(--font-chalk)] text-2xl text-[var(--chalk-amber)]"
                    animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.15, 1] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                  >
                    flame returns!
                  </motion.div>
                )}
                {animation === 'bleach' && (
                  <motion.p
                    className="absolute bottom-6 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-white)]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Litmus → white (bleached)
                  </motion.p>
                )}
              </AnimatePresence>

              {lastResultText && (
                <p className="w-full text-center font-[family-name:var(--font-ui)] text-sm font-semibold text-[var(--chalk-teal)]">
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

      <NotebookPanel
        open={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        notes={GAS_NOTES}
        title="Gas test notes"
      />
      <DragOverlay>
        {dragging ? (
          <div className="rounded-xl bg-white px-3 py-2 text-xs font-bold shadow-lg">{dragging}</div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
