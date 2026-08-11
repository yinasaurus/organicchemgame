import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useProgress } from '../../../progress'
import { NotebookPanel } from '../../NotebookPanel'
import { LabChrome } from '../../shared/LabChrome'
import { ObservationLog } from '../../shared/ObservationLog'
import { useLabStore } from '../../labStore'
import {
  APPARATUS_NOTES,
  promptFor,
  type ApparatusId,
  type ScaleKind,
} from './apparatusData'
import { useApparatusStore } from './apparatusStore'

function ApparatusArt({ id }: { id: ApparatusId }) {
  if (id === 'burette') {
    return (
      <svg viewBox="0 0 80 220" className="h-52 w-16" aria-hidden>
        <rect x="32" y="8" width="16" height="160" rx="2" fill="#eef7fb" stroke="#5a8a9a" strokeWidth="2" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1="48" y1={20 + i * 24} x2="58" y2={20 + i * 24} stroke="#5a8a9a" strokeWidth="1.2" />
        ))}
        <path d="M34 168 L40 190 L46 168 Z" fill="#c5dce6" stroke="#5a8a9a" strokeWidth="1.5" />
        <rect x="28" y="188" width="24" height="8" rx="2" fill="#ff7a59" />
      </svg>
    )
  }
  if (id === 'measuring-cylinder') {
    return (
      <svg viewBox="0 0 90 200" className="h-48 w-20" aria-hidden>
        <path d="M28 20 H62 V170 Q45 188 28 170 Z" fill="#eef7fb" stroke="#5a8a9a" strokeWidth="2.5" />
        <rect x="26" y="12" width="38" height="12" rx="3" fill="#7aa8b8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1="62" y1={40 + i * 28} x2="72" y2={40 + i * 28} stroke="#5a8a9a" />
        ))}
      </svg>
    )
  }
  if (id === 'thermometer') {
    return (
      <svg viewBox="0 0 60 200" className="h-48 w-14" aria-hidden>
        <rect x="24" y="10" width="12" height="140" rx="6" fill="#fff5f5" stroke="#e06b6b" strokeWidth="2" />
        <circle cx="30" cy="170" r="16" fill="#ff7a59" stroke="#e06b6b" strokeWidth="2" />
        <rect x="27" y="50" width="6" height="120" fill="#ff7a59" />
      </svg>
    )
  }
  if (id === 'pipette') {
    return (
      <svg viewBox="0 0 60 200" className="h-48 w-14" aria-hidden>
        <rect x="22" y="8" width="16" height="30" rx="4" fill="#c8f0ec" stroke="#1aa6a0" strokeWidth="2" />
        <path d="M26 38 H34 L38 160 L30 180 L22 160 Z" fill="#eef7fb" stroke="#5a8a9a" strokeWidth="2" />
      </svg>
    )
  }
  if (id === 'conical-flask') {
    return (
      <svg viewBox="0 0 120 140" className="h-40 w-32" aria-hidden>
        <rect x="50" y="10" width="20" height="28" rx="2" fill="#eef7fb" stroke="#5a8a9a" strokeWidth="2" />
        <path d="M45 38 L28 120 Q60 138 92 120 L75 38 Z" fill="#eef7fb" stroke="#5a8a9a" strokeWidth="2.5" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 120 100" className="h-36 w-40" aria-hidden>
      <rect x="20" y="20" width="80" height="70" rx="6" fill="#eef7fb" stroke="#5a8a9a" strokeWidth="2.5" />
    </svg>
  )
}

function ScaleReader({
  scale,
  min,
  max,
  markerFraction,
  unit,
}: {
  scale: ScaleKind
  min: number
  max: number
  markerFraction: number
  unit: string
}) {
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const t = i / 10
    const value = max - t * (max - min)
    return { t, value }
  })

  // Burette: reading increases downward — top of SVG = min reading in window
  const isBurette = scale === 'burette'
  const meniscusY = isBurette
    ? 24 + markerFraction * 160
    : 24 + (1 - markerFraction) * 160

  return (
    <div className="flex flex-col items-center">
      <p className="mb-1 font-[family-name:var(--font-chalk)] text-xs capitalize text-[var(--chalk-teal)]">
        {scale === 'cylinder' ? 'measuring cylinder' : scale} · {min}–{max} {unit}
      </p>
      <svg viewBox="0 0 100 220" className="h-56 w-24 drop-shadow-sm" aria-hidden>
        <rect x="30" y="16" width="28" height="180" rx="4" fill="none" stroke="var(--chalk-white)" strokeWidth="1.5" />
        <motion.rect
          x="33"
          width="22"
          fill={scale === 'thermometer' ? 'var(--chalk-coral)' : 'var(--chalk-teal)'}
          opacity="0.45"
          initial={false}
          animate={{
            y: meniscusY,
            height: 196 - meniscusY,
          }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        />
        {/* meniscus curve hint */}
        <ellipse
          cx="44"
          cy={meniscusY + 2}
          rx="11"
          ry="3"
          fill={scale === 'thermometer' ? 'var(--chalk-coral)' : 'var(--chalk-teal)'}
          opacity="0.7"
        />
        {ticks.map((tick, i) => {
          const y = 24 + (i / (ticks.length - 1)) * 160
          const label = isBurette
            ? (min + (i / (ticks.length - 1)) * (max - min)).toFixed(0)
            : tick.value.toFixed(0)
          return (
            <g key={i}>
              <line x1="58" y1={y} x2={i % 2 === 0 ? 72 : 66} y2={y} stroke="var(--chalk-dim)" strokeWidth="1.2" />
              {i % 2 === 0 && (
                <text x="74" y={y + 3} fill="var(--chalk-dim)" fontSize="8">
                  {label}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <p className="mt-1 font-[family-name:var(--font-ui)] text-[10px] text-[var(--chalk-dim)]">
        eye level · bottom of meniscus
      </p>
    </div>
  )
}

export function ApparatusLab() {
  const finishAttempt = useLabStore((s) => s.finishAttempt)
  const { examLevel } = useProgress()
  const level = examLevel ?? 'n'
  const notebookOpen = useLabStore((s) => s.notebookOpen)
  const setNotebookOpen = useLabStore((s) => s.setNotebookOpen)
  const setMascotMood = useLabStore((s) => s.setMascotMood)

  const index = useApparatusStore((s) => s.index)
  const answers = useApparatusStore((s) => s.answers)
  const observations = useApparatusStore((s) => s.observations)
  const feedback = useApparatusStore((s) => s.feedback)
  const showHint = useApparatusStore((s) => s.showHint)
  const current = useApparatusStore((s) => s.current)
  const setAnswer = useApparatusStore((s) => s.setAnswer)
  const next = useApparatusStore((s) => s.next)
  const prev = useApparatusStore((s) => s.prev)
  const setShowHint = useApparatusStore((s) => s.setShowHint)
  const reset = useApparatusStore((s) => s.reset)
  const logIdentify = useApparatusStore((s) => s.logIdentify)
  const logScale = useApparatusStore((s) => s.logScale)
  const buildCheckPayload = useApparatusStore((s) => s.buildCheckPayload)

  const q = current()
  const [draft, setDraft] = useState(answers[q.id] ?? '')

  useEffect(() => {
    setDraft(answers[q.id] ?? '')
  }, [q.id, answers])

  const scaffolding = level === 'n'

  function saveCurrent() {
    setAnswer(q.id, draft)
    if (q.kind === 'identify') {
      const label = q.choices.find((c) => c.id === draft)?.label
      if (label) logIdentify(label)
    } else if (draft) {
      logScale(`${draft} ${q.unit}`)
    }
  }

  function checkAll() {
    saveCurrent()
    // flush draft into store before build
    useApparatusStore.getState().setAnswer(q.id, draft)
    const payload = buildCheckPayload()
    finishAttempt({
      moduleId: 'apparatus',
      moduleTitle: 'Apparatus & Measurement',
      correct: payload.correct,
      studentSummary: payload.studentSummary,
      expectedSummary: payload.expectedSummary,
      observations: useApparatusStore.getState().observations,
      details: payload.details,
      xpEarned: payload.correct ? 30 : 10,
      tip: payload.tip,
    })
    reset()
  }

  return (
    <>
      <LabChrome
        title="apparatus & measurement"
        subtitle={scaffolding ? 'N-Level · names + scale reading' : 'meniscus skills'}
        mood="apparatus"
        rightSlot={
          <button type="button" onClick={() => setNotebookOpen(true)} className="chalk-btn-ghost">
            notebook
          </button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-dim)]">
            <span>step {index + 1} of 6</span>
            <span className="text-[var(--chalk-amber)]">
              {q.kind === 'identify' ? 'identify' : 'read scale'}
            </span>
          </div>

          <div className="chalk-panel relative flex flex-wrap items-center justify-center gap-8 px-4 py-8">
            {(showHint || feedback) && (
              <div className="absolute right-3 top-3 z-10 max-w-[10rem] rotate-[4deg] rounded-sm bg-[var(--chalk-amber)] px-3 py-2 font-[family-name:var(--font-chalk)] text-[12px] text-[var(--sticky-ink)] shadow-md">
                <span className="absolute -top-2 left-3 h-3 w-3 rounded-full bg-[var(--sticky-pin)]" />
                {showHint ? q.hint : feedback}
              </div>
            )}
            {q.kind === 'identify' ? (
              <ApparatusArt id={q.apparatusId} />
            ) : (
              <ScaleReader
                scale={q.scale}
                min={q.min}
                max={q.max}
                markerFraction={q.markerFraction}
                unit={q.unit}
              />
            )}
            <div className="max-w-sm">
              <h2 className="font-[family-name:var(--font-chalk)] text-[19px] text-[var(--chalk-white)]">
                {promptFor(q, level)}
              </h2>
              {scaffolding && (
                <button
                  type="button"
                  onClick={() => {
                    setShowHint(true)
                    setMascotMood('think')
                  }}
                  className="mt-2 chalk-btn-ghost"
                >
                  need a hint?
                </button>
              )}
            </div>
          </div>

          <section className="chalk-panel p-4">
            {q.kind === 'identify' ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {q.choices.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setDraft(c.id)}
                    className="chalk-opt"
                    data-selected={draft === c.id}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            ) : (
              <label className="block font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
                your reading ({q.unit})
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  inputMode="decimal"
                  placeholder={scaffolding ? `e.g. ${q.answer}` : undefined}
                  className="mt-1 w-full max-w-xs rounded-lg border border-[var(--chalk-dim)] bg-transparent px-3 py-2 text-base text-[var(--chalk-white)] outline-none focus:border-[var(--chalk-teal)]"
                />
              </label>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  prev()
                  setDraft(useApparatusStore.getState().answers[useApparatusStore.getState().current().id] ?? '')
                }}
                disabled={index === 0}
                className="chalk-btn-ghost disabled:opacity-40"
              >
                back
              </button>
              {index < 5 ? (
                <button
                  type="button"
                  onClick={() => {
                    saveCurrent()
                    next()
                    const nq = useApparatusStore.getState().current()
                    setDraft(useApparatusStore.getState().answers[nq.id] ?? '')
                    setMascotMood('think')
                  }}
                  className="chalk-btn-check"
                >
                  next
                </button>
              ) : (
                <button type="button" onClick={checkAll} className="chalk-btn-check">
                  check
                </button>
              )}
            </div>
          </section>

          <ObservationLog entries={observations} emptyHint="answers you save appear here." />
        </div>
      </LabChrome>

      <NotebookPanel
        open={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        notes={APPARATUS_NOTES}
        title="Measurement notes"
      />
    </>
  )
}
