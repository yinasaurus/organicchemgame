import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProgress } from '../../progress'
import { ChalkboardShell, StickyNote, XpPill } from '../chalk'
import {
  PLAYABLE_MODULES,
  modulesForLevel,
  useLabStore,
  type ExamLevel,
  type LabModuleId,
} from '../labStore'
import { buildRandomQuiz, type QuizQuestion } from './quizBank'
import { playLabSound } from '../shared/labSounds'

type Phase = 'intro' | 'quiz'

type AnswerLog = {
  question: QuizQuestion
  chosen: number
  correct: boolean
}

const QUIZ_LEN = 5

export function RandomTestLab() {
  const backToLabMenu = useLabStore((s) => s.backToLabMenu)
  const openLabModule = useLabStore((s) => s.openLabModule)
  const { examLevel, xp, streak } = useProgress()
  const level = (examLevel ?? 'o') as ExamLevel

  const [phase, setPhase] = useState<Phase>('intro')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [locked, setLocked] = useState(false)
  const [log, setLog] = useState<AnswerLog[]>([])

  const q = questions[index]
  const score = log.filter((a) => a.correct).length

  const surpriseStations = useMemo(() => {
    return modulesForLevel(level)
      .filter((m) => m.status === 'ready' && PLAYABLE_MODULES.includes(m.id))
      .map((m) => m.id)
  }, [level])

  function startQuiz() {
    setQuestions(buildRandomQuiz(level, QUIZ_LEN))
    setIndex(0)
    setSelected(null)
    setLocked(false)
    setLog([])
    setPhase('quiz')
    playLabSound('click')
  }

  function surpriseStation() {
    if (surpriseStations.length === 0) return
    const id = surpriseStations[Math.floor(Math.random() * surpriseStations.length)] as LabModuleId
    playLabSound('soft')
    openLabModule(id)
  }

  function confirmAnswer() {
    if (selected == null || !q || locked) return
    const correct = selected === q.correctIndex
    setLocked(true)
    playLabSound(correct ? 'soft' : 'click')
    const entry: AnswerLog = { question: q, chosen: selected, correct }
    const nextLog = [...log, entry]
    setLog(nextLog)

    window.setTimeout(() => {
      if (index + 1 >= questions.length) {
        const correctCount = nextLog.filter((a) => a.correct).length
        useLabStore.getState().finishAttempt({
          moduleId: q.moduleId,
          moduleTitle: 'Random test',
          correct: correctCount >= Math.ceil(questions.length * 0.6),
          studentSummary: `Random test: ${correctCount}/${questions.length} correct`,
          expectedSummary: `Mixed check across lab topics (${questions.length} questions)`,
          observations: [],
          details: nextLog.map((a) => ({
            label: a.question.prompt.slice(0, 42) + (a.question.prompt.length > 42 ? '…' : ''),
            yours: a.question.choices[a.chosen] ?? '—',
            expected: a.question.choices[a.question.correctIndex] ?? '—',
            ok: a.correct,
          })),
          xpEarned: correctCount * 12 + (correctCount === questions.length ? 20 : 0),
          tip:
            nextLog.find((a) => !a.correct)?.question.tip ??
            'Clean sweep — try a hands-on station next!',
        })
      } else {
        setIndex((i) => i + 1)
        setSelected(null)
        setLocked(false)
      }
    }, correct ? 650 : 1100)
  }

  if (phase === 'intro') {
    return (
      <ChalkboardShell mood="general">
        <div className="mx-auto flex min-h-svh w-full max-w-lg flex-col px-4 py-10">
          <button
            type="button"
            onClick={backToLabMenu}
            className="mb-6 self-start font-[family-name:var(--font-chalk)] text-[15px] text-[var(--chalk-dim)]"
          >
            ← lab menu
          </button>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-amber)]">
                random test
              </p>
              <h1 className="mt-1 font-[family-name:var(--font-chalk)] text-4xl text-[var(--chalk-white)]">
                quick challenge
              </h1>
              <p className="mt-3 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
                {QUIZ_LEN} mixed questions from your level — gases, apparatus, QA, titration, and
                planning. No station picking: the quiz picks for you.
              </p>
            </div>
            <StickyNote rotate={-2}>practice is chill · this is the check</StickyNote>
          </div>

          <div className="mt-10 space-y-3">
            <button type="button" onClick={startQuiz} className="w-full chalk-btn-check py-3 text-base">
              start {QUIZ_LEN}-question test
            </button>
            <button type="button" onClick={surpriseStation} className="w-full chalk-btn-ghost py-3">
              surprise hands-on station
            </button>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <XpPill xp={xp} />
            <span className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-pink)]">
              streak: {streak} ◆
            </span>
          </div>
        </div>
      </ChalkboardShell>
    )
  }

  if (!q) return null

  return (
    <ChalkboardShell mood="general">
      <div className="mx-auto flex min-h-svh w-full max-w-xl flex-col px-4 py-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={backToLabMenu}
            className="font-[family-name:var(--font-chalk)] text-[15px] text-[var(--chalk-dim)]"
          >
            ← exit test
          </button>
          <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-amber)]">
            question {index + 1} / {questions.length}
          </p>
          <p className="font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
            score {score}
          </p>
        </div>

        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-[var(--chalk-dim)]/30">
          <motion.div
            className="h-full bg-[var(--chalk-teal)]"
            initial={false}
            animate={{ width: `${((index + (locked ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={q.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="chalk-panel p-5"
          >
            <p className="font-[family-name:var(--font-ui)] text-[10px] uppercase tracking-wide text-[var(--chalk-dim)]">
              {q.moduleId}
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-chalk)] text-xl text-[var(--chalk-white)]">
              {q.prompt}
            </h2>
            <div className="mt-4 grid gap-2">
              {q.choices.map((choice, i) => {
                const isPick = selected === i
                const showAnswer = locked
                const isCorrect = i === q.correctIndex
                let cls = 'chalk-opt text-left'
                if (showAnswer && isCorrect) cls += ' ring-1 ring-[var(--chalk-teal)]'
                if (showAnswer && isPick && !isCorrect) cls += ' opacity-60'
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={locked}
                    data-selected={isPick}
                    onClick={() => setSelected(i)}
                    className={cls}
                  >
                    {choice}
                  </button>
                )
              })}
            </div>

            {locked && selected !== q.correctIndex && (
              <p className="mt-3 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-coral)]">
                {q.tip}
              </p>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                disabled={selected == null || locked}
                onClick={confirmAnswer}
                className="chalk-btn-check disabled:opacity-50"
              >
                {locked ? (index + 1 >= questions.length ? 'finishing…' : 'next…') : 'lock in'}
              </button>
            </div>
          </motion.section>
        </AnimatePresence>
      </div>
    </ChalkboardShell>
  )
}
