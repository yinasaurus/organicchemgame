import type { GameMode, TopicId } from '../data/types'
import { topicTips } from '../data/topicTips'
import { getAccuracySummary } from '../lib/accuracy'
import { getTopicStats } from '../lib/topicStats'
import { useGameStore } from '../state/gameStore'

const topics: Array<{
  id: TopicId | 'spaced'
  title: string
  blurb: string
}> = [
  { id: 'alkanes', title: 'Alkanes', blurb: 'Free-radical substitution with Br₂ / UV.' },
  { id: 'alkenes', title: 'Alkenes', blurb: 'Addition, hydration, cold KMnO₄ diol test.' },
  {
    id: 'halogenoalkanes',
    title: 'Halogenoalkanes',
    blurb: 'Substitution vs elimination — aqueous vs ethanolic KOH.',
  },
  {
    id: 'alcohols',
    title: 'Alcohols',
    blurb: 'Oxidation, reduction, primary / secondary / tertiary traps.',
  },
  { id: 'carbonyls', title: 'Aldehydes & Ketones', blurb: 'Oxidation of aldehydes; NaBH₄ reduction.' },
  {
    id: 'carboxylicAcids',
    title: 'Carboxylic Acids & Derivatives',
    blurb: 'Acyl chlorides, esters, amides, hydrolysis.',
  },
  { id: 'arenes', title: 'Arenes', blurb: 'Nitration, side-chain oxidation, nitro → phenylamine.' },
  { id: 'amines', title: 'Amines & Nitriles', blurb: 'From haloalkanes, nitriles (LiAlH₄), and ArNO₂ reduction.' },
  {
    id: 'aminoAcids',
    title: 'Amino Acids & Peptides',
    blurb: 'Zwitterions, acid/base forms, esterification, condensation.',
  },
  {
    id: 'mixed',
    title: 'Mixed Synthesis Route',
    blurb: 'Multi-step A-level style pathways across topics.',
  },
  {
    id: 'spaced',
    title: 'Spaced Revision',
    blurb: 'Puzzles targeting reagents you miss most often.',
  },
]

const modes: Array<{ id: GameMode; label: string; blurb: string }> = [
  { id: 'practice', label: 'Practice', blurb: 'Hints free · no timer' },
  { id: 'exam', label: 'Exam', blurb: 'Timed · no hints' },
  { id: 'spaced', label: 'Spaced', blurb: 'Weak spots first' },
]

export function TopicSelect() {
  const selectTopic = useGameStore((s) => s.selectTopic)
  const mode = useGameStore((s) => s.mode)
  const setMode = useGameStore((s) => s.setMode)
  const score = useGameStore((s) => s.score)
  const streak = useGameStore((s) => s.streak)
  const bestStreak = useGameStore((s) => s.bestStreak)
  const puzzlesCompleted = useGameStore((s) => s.puzzlesCompleted)
  const animationsEnabled = useGameStore((s) => s.animationsEnabled)
  const setAnimationsEnabled = useGameStore((s) => s.setAnimationsEnabled)
  const setHowToOpen = useGameStore((s) => s.setHowToOpen)
  const accuracy = getAccuracySummary()

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-4 py-10 sm:py-14">
      <header className="mb-8 text-left">
        <p className="mb-2 font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent)]">
          H2 Chemistry · Organic
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
          Synthesis Route
        </h1>
        <p className="mt-3 max-w-xl text-base text-[var(--ink-muted)]">
          Drag reagents onto the compound. Build exam-style pathways from start to target —
          functional group by functional group.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--ink-muted)]">
          <span>
            Score <strong className="text-[var(--ink)]">{score}</strong>
          </span>
          <span>
            Streak <strong className="text-[var(--ink)]">{streak}</strong>
            <span className="text-[var(--ink-muted)]"> (best {bestStreak})</span>
          </span>
          <span>
            Cleared <strong className="text-[var(--ink)]">{puzzlesCompleted}</strong>
          </span>
          <button
            type="button"
            onClick={() => setHowToOpen(true)}
            className="text-[var(--accent)] underline-offset-2 hover:underline"
          >
            How to play
          </button>
          <button
            type="button"
            onClick={() => setAnimationsEnabled(!animationsEnabled)}
            className="text-[var(--accent)] underline-offset-2 hover:underline"
          >
            Animations {animationsEnabled ? 'on' : 'off'}
          </button>
        </div>
      </header>

      {accuracy.attempts > 0 && (
        <div className="mb-6 rounded-xl border border-[var(--glass-edge)] bg-white/70 px-4 py-3 text-sm text-[var(--ink-muted)]">
          Lifetime reagent accuracy:{' '}
          <strong className="text-[var(--ink)]">{accuracy.accuracyPct}%</strong>
          {' · '}
          {accuracy.wrong} miss{accuracy.wrong === 1 ? '' : 'es'} to revisit in Spaced mode
        </div>
      )}

      <section className="mb-8">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Study mode
        </h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id)
                if (m.id === 'spaced') selectTopic('spaced')
              }}
              className={`rounded-xl border px-4 py-3 text-left transition ${
                mode === m.id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--glass-edge)] bg-[var(--glass)] hover:border-[var(--accent)]'
              }`}
            >
              <p className="font-semibold text-[var(--ink)]">{m.label}</p>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{m.blurb}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-2.5">
        {topics.map((t) => {
          const stats = t.id === 'spaced' ? null : getTopicStats(t.id)
          const tip = t.id !== 'spaced' ? topicTips[t.id] : null
          const pct =
            stats && stats.attempts > 0
              ? Math.round((stats.correct / stats.attempts) * 100)
              : null
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                if (t.id === 'spaced') setMode('spaced')
                selectTopic(t.id)
              }}
              className="group flex min-h-11 items-center justify-between gap-4 rounded-2xl border border-[var(--glass-edge)] bg-[var(--glass)] px-5 py-3.5 text-left transition hover:border-[var(--accent)] hover:bg-white"
            >
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                  {t.title}
                </h2>
                <p className="mt-0.5 text-sm text-[var(--ink-muted)]">{t.blurb}</p>
                {tip && (
                  <p className="mt-1.5 line-clamp-1 text-[11px] text-[var(--accent)]">
                    Watch for: {tip.traps[0]}
                  </p>
                )}
                {stats && (
                  <p className="mt-2 text-[11px] text-[var(--ink-muted)]">
                    {stats.attempts === 0
                      ? 'Not started'
                      : `${stats.correct}/${stats.attempts} correct (${pct}%) · ${stats.hintsUsed} hint${stats.hintsUsed === 1 ? '' : 's'}`}
                  </p>
                )}
              </div>
              <span className="text-[var(--accent)]" aria-hidden>
                →
              </span>
            </button>
          )
        })}

        <button
          type="button"
          onClick={() => selectTopic('all')}
          className="mt-1 rounded-xl px-2 py-2 text-left text-sm font-medium text-[var(--accent)] underline-offset-2 hover:underline"
        >
          Browse all puzzles
        </button>
      </div>
    </div>
  )
}
