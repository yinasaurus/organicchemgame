import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { Burette } from '../../Burette'
import { NotebookPanel } from '../../NotebookPanel'
import {
  LAB_SHELF_ITEMS,
  ShelfBottle,
  ShelfBottlePreview,
} from '../../ReagentToolShelf'
import {
  ApparatusLabel,
  ChalkBench,
  DashedShelf,
  StickyNote,
} from '../../chalk'
import { HazardBadge } from '../../shared/HazardBadge'
import { LabChrome } from '../../shared/LabChrome'
import { useLabStore } from '../../labStore'
import {
  Flask,
  TITRATION_FLASK_ID,
  VesselObservationLog,
  useVesselStore,
} from '../../vessels'
import {
  EXPECTED_CONC,
  TITRATION_QUESTION,
  TITRE_TARGET,
  flaskColor,
  useTitrationStore,
} from './titrationStore'

function FlaskDropZone({ children }: { children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'lab-bench-drop' })
  return (
    <div
      ref={setNodeRef}
      className={`rounded-[10px] p-2 transition ${isOver ? 'bg-[rgba(127,209,181,0.08)] ring-1 ring-[var(--chalk-teal)]' : ''}`}
    >
      {children}
    </div>
  )
}

export function TitrationLab() {
  const finishAttempt = useLabStore((s) => s.finishAttempt)
  const notebookOpen = useLabStore((s) => s.notebookOpen)
  const setNotebookOpen = useLabStore((s) => s.setNotebookOpen)
  const setMascotMood = useLabStore((s) => s.setMascotMood)

  const volumeAdded = useTitrationStore((s) => s.volumeAdded)
  const phase = useTitrationStore((s) => s.phase)
  const feedback = useTitrationStore((s) => s.feedback)
  const observations = useTitrationStore((s) => s.observations)
  const selectedAnswer = useTitrationStore((s) => s.selectedAnswer)
  const titreInput = useTitrationStore((s) => s.titreInput)
  const concInput = useTitrationStore((s) => s.concInput)
  const addDrop = useTitrationStore((s) => s.addDrop)
  const reset = useTitrationStore((s) => s.reset)
  const selectAnswer = useTitrationStore((s) => s.selectAnswer)
  const setTitreInput = useTitrationStore((s) => s.setTitreInput)
  const setConcInput = useTitrationStore((s) => s.setConcInput)
  const buildCheckPayload = useTitrationStore((s) => s.buildCheckPayload)

  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)
  const dragging = LAB_SHELF_ITEMS.find((i) => i.id === draggingId)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
  )

  useEffect(() => {
    const vs = useVesselStore.getState()
    vs.ensureVessel({
      id: TITRATION_FLASK_ID,
      kind: 'flask',
      label: 'Conical flask',
      capacityMl: 100,
      contents: [
        { id: 'hcl', label: 'HCl(aq)', volumeMl: 25, color: 'rgba(240, 248, 255, 0.55)' },
      ],
      color: flaskColor('ready', 0),
      temperatureC: 25,
    })
    vs.clearObservations()
  }, [])

  function onDragEnd(e: DragEndEvent) {
    setDraggingId(null)
    if (e.over?.id !== 'lab-bench-drop') return
    const id = String(e.active.id)
    if (id === 'indicator') {
      useTitrationStore.setState({
        feedback: 'phenolphthalein added — colourless in acid.',
      })
      setMascotMood('cheer')
    } else if (id === 'acid') {
      useTitrationStore.setState({ feedback: 'HCl sample ready in the flask.' })
    } else {
      useTitrationStore.setState({
        feedback: 'use the burette tap for NaOH in this titration.',
      })
      setMascotMood('curious')
    }
  }

  function checkAnswer() {
    if (!selectedAnswer) {
      useTitrationStore.setState({ feedback: 'pick an endpoint answer first!' })
      setMascotMood('curious')
      return
    }
    setRevealed(true)
    const payload = buildCheckPayload()
    finishAttempt({
      moduleId: 'titration',
      moduleTitle: 'Acid–Base Titration',
      correct: payload.correct,
      studentSummary: payload.studentSummary,
      expectedSummary: payload.expectedSummary,
      observations,
      details: payload.details,
      xpEarned: payload.correct ? 40 : 10,
      tip: payload.tip,
    })
    reset()
    setRevealed(false)
  }

  const stickyText =
    feedback ??
    (phase === 'near'
      ? 'psst — add dropwise near the endpoint!'
      : phase === 'endpoint'
        ? 'pale pink holding — record the titre!'
        : 'hold the tap · slow near the end')

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e: DragStartEvent) => setDraggingId(String(e.active.id))}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDraggingId(null)}
    >
      <LabChrome
        title="titration station"
        subtitle={`target ≈ ${TITRE_TARGET} cm³ · phenolphthalein`}
        mood="titration"
        rightSlot={
          <button type="button" onClick={() => setNotebookOpen(true)} className="chalk-btn-ghost">
            notebook
          </button>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[150px_1fr]">
          <DashedShelf>
            <HazardBadge kind="corrosive" />
            {LAB_SHELF_ITEMS.map((item) => (
              <div key={item.id} className="flex w-full flex-col items-center gap-1">
                <ShelfBottle item={item} />
              </div>
            ))}
            <button
              type="button"
              onClick={reset}
              className="mt-1 font-[family-name:var(--font-ui)] text-[11px] text-[var(--chalk-dim)] underline"
            >
              reset flask
            </button>
          </DashedShelf>

          <div className="space-y-4">
            <ChalkBench sticky={<StickyNote>{stickyText}</StickyNote>}>
              <div className="relative z-[1] flex flex-col items-center">
                <Burette volumeAdded={volumeAdded} onAddDrop={addDrop} />
                <ApparatusLabel>burette</ApparatusLabel>
              </div>
              <FlaskDropZone>
                <div className="relative z-[1] flex flex-col items-center">
                  <Flask vesselId={TITRATION_FLASK_ID} />
                  <ApparatusLabel>conical flask</ApparatusLabel>
                  <p className="mt-1 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-amber)]">
                    {volumeAdded.toFixed(2)} cm³ alkali · {phase}
                  </p>
                </div>
              </FlaskDropZone>
            </ChalkBench>

            <VesselObservationLog
              title="observations"
              emptyHint="open the burette — drops and colour changes log here."
            />

            <section className="chalk-panel p-4 sm:p-5">
              <p className="font-[family-name:var(--font-chalk)] text-[13px] text-[var(--chalk-coral)]">
                check your understanding
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-chalk)] text-[19px] leading-snug text-[var(--chalk-white)]">
                {TITRATION_QUESTION.prompt}
              </h2>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {TITRATION_QUESTION.choices.map((c) => {
                  const selected = selectedAnswer === c.id
                  const isCorrectChoice = c.id === 'endpoint-pink'
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectAnswer(c.id)}
                      className="chalk-opt"
                      data-selected={selected}
                      data-correct={revealed && isCorrectChoice}
                    >
                      {c.label}
                    </button>
                  )
                })}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
                  your titre (cm³)
                  <input
                    value={titreInput}
                    onChange={(e) => setTitreInput(e.target.value)}
                    inputMode="decimal"
                    placeholder={volumeAdded.toFixed(2)}
                    className="mt-1 w-full rounded-lg border border-[var(--chalk-dim)] bg-transparent px-3 py-2 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-white)] outline-none focus:border-[var(--chalk-teal)]"
                  />
                </label>
                <label className="font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
                  [NaOH] (mol dm⁻³) — optional
                  <input
                    value={concInput}
                    onChange={(e) => setConcInput(e.target.value)}
                    inputMode="decimal"
                    placeholder={`≈ ${EXPECTED_CONC}`}
                    className="mt-1 w-full rounded-lg border border-[var(--chalk-dim)] bg-transparent px-3 py-2 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-white)] outline-none focus:border-[var(--chalk-teal)]"
                  />
                </label>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setNotebookOpen(true)} className="chalk-btn-ghost">
                  view notebook
                </button>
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
        notes={TITRATION_QUESTION.notes}
        title="titration notes"
      />

      <DragOverlay dropAnimation={null}>
        {dragging ? <ShelfBottlePreview item={dragging} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
