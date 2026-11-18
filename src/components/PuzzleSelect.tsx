import { useMemo, useState } from 'react'
import { getCompound } from '../data/reactions'
import { topicTips } from '../data/topicTips'
import type { Difficulty, PuzzleKind, TopicId } from '../data/types'
import { matchesLevelFilter } from '../data/types'
import { loadContentLevelFilter } from '../lib/contentLevel'
import { listPuzzlesForTopic, useGameStore } from '../state/gameStore'

const titles: Record<string, string> = {
  all: 'All puzzles',
  spaced: 'Spaced revision',
  alkanes: 'Alkanes',
  alkenes: 'Alkenes',
  halogenoalkanes: 'Halogenoalkanes',
  alcohols: 'Alcohols',
  carbonyls: 'Aldehydes & Ketones',
  carboxylicAcids: 'Carboxylic Acids & Derivatives',
  arenes: 'Arenes',
  amines: 'Amines & Nitriles',
  aminoAcids: 'Amino Acids',
  mixed: 'Mixed Synthesis',
}

const diffColors: Record<Difficulty, string> = {
  easy: 'bg-emerald-100 text-emerald-800',
  medium: 'bg-amber-100 text-amber-900',
  hard: 'bg-rose-100 text-rose-800',
}

const kindLabel: Record<PuzzleKind, string> = {
  forward: 'Forward',
  reverse: 'Reverse',
  stepLimit: 'Step limit',
}

export function PuzzleSelect() {
  const selectedTopic = useGameStore((s) => s.selectedTopic)
  const mode = useGameStore((s) => s.mode)
  const startPuzzle = useGameStore((s) => s.startPuzzle)
  const setScreen = useGameStore((s) => s.setScreen)
  const all = listPuzzlesForTopic(selectedTopic)

  const [diffFilter, setDiffFilter] = useState<Difficulty | 'all'>('all')
  const [kindFilter, setKindFilter] = useState<PuzzleKind | 'all'>('all')

  const levelFilter = loadContentLevelFilter()

  const puzzles = useMemo(
    () =>
      all.filter((p) => {
        if (!matchesLevelFilter(p.level, levelFilter)) return false
        if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false
        if (kindFilter !== 'all' && p.kind !== kindFilter) return false
        return true
      }),
    [all, diffFilter, kindFilter, levelFilter],
  )

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-4 py-8">
      <button
        type="button"
        onClick={() => setScreen('topics')}
        className="mb-6 self-start text-sm font-medium text-[var(--accent)]"
      >
        ← Topics
      </button>

      <h1 className="text-3xl font-bold text-[var(--ink)]">
        {titles[selectedTopic] ?? 'Puzzles'}
      </h1>
      <p className="mt-2 text-sm text-[var(--ink-muted)]">
        Mode: <strong className="text-[var(--ink)]">{mode}</strong>
        {' · '}
        {puzzles.length} puzzle{puzzles.length === 1 ? '' : 's'} shown
      </p>

      {selectedTopic !== 'all' &&
        selectedTopic !== 'spaced' &&
        topicTips[selectedTopic as TopicId] && (
          <div className="mt-5 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-soft)]/50 px-4 py-3 text-left text-xs text-[var(--ink)]">
            <p className="font-semibold text-[var(--accent)]">Before you start</p>
            <p className="mt-1 text-[var(--ink-muted)]">
              {topicTips[selectedTopic as TopicId].tip}
            </p>
            <p className="mt-2 text-[var(--ink-muted)]">
              Common traps: {topicTips[selectedTopic as TopicId].traps.join(' · ')}
            </p>
          </div>
        )}

      <div className="mt-5 flex flex-wrap gap-2">
        <FilterChip
          label="All levels"
          active={diffFilter === 'all'}
          onClick={() => setDiffFilter('all')}
        />
        {(['easy', 'medium', 'hard'] as const).map((d) => (
          <FilterChip
            key={d}
            label={d}
            active={diffFilter === d}
            onClick={() => setDiffFilter(d)}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <FilterChip
          label="All types"
          active={kindFilter === 'all'}
          onClick={() => setKindFilter('all')}
        />
        {(['forward', 'reverse', 'stepLimit'] as const).map((k) => (
          <FilterChip
            key={k}
            label={kindLabel[k]}
            active={kindFilter === k}
            onClick={() => setKindFilter(k)}
          />
        ))}
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {puzzles.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => startPuzzle(p.id)}
              className="flex w-full flex-col gap-1 rounded-2xl border border-[var(--glass-edge)] bg-[var(--glass)] px-5 py-4 text-left transition hover:border-[var(--accent)] hover:bg-white"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-[var(--ink)]">{p.title}</span>
                <span className="shrink-0 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  {p.optimalMoves} step{p.optimalMoves === 1 ? '' : 's'}
                  {p.maxMoves != null ? ` · ≤${p.maxMoves}` : ''}
                  {mode === 'exam' && p.examSeconds ? ` · ${p.examSeconds}s` : ''}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase ${diffColors[p.difficulty]}`}
                >
                  {p.difficulty}
                </span>
                <span className="rounded-md bg-[var(--bench-deep)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--ink-muted)]">
                  {kindLabel[p.kind]}
                </span>
              </div>
              <p className="text-sm text-[var(--ink-muted)]">
                {getCompound(p.startId).name} → {getCompound(p.targetId).name}
              </p>
              <p className="text-xs text-[var(--ink-muted)]">{p.description}</p>
            </button>
          </li>
        ))}
        {puzzles.length === 0 && (
          <li className="rounded-xl border border-dashed border-[var(--glass-edge)] px-4 py-8 text-center text-sm text-[var(--ink-muted)]">
            No puzzles match these filters — try All levels / All types.
          </li>
        )}
      </ul>
    </div>
  )
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-8 rounded-lg border px-2.5 text-xs capitalize ${
        active
          ? 'border-[var(--accent)] bg-[var(--accent)] font-medium text-white'
          : 'border-[var(--glass-edge)] bg-white text-[var(--ink-muted)]'
      }`}
    >
      {label}
    </button>
  )
}
