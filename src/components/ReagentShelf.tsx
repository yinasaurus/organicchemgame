import { useMemo } from 'react'
import { reagents } from '../data/reactions'
import { getRelevantReagentLabels } from '../lib/pathValidation'
import { useGameStore } from '../state/gameStore'
import { ReagentBottle } from './ReagentBottle'

type Props = {
  selectedLabel: string | null
  onSelect: (label: string) => void
}

export function ReagentShelf({ selectedLabel, onSelect }: Props) {
  const setHoveredReagent = useGameStore((s) => s.setHoveredReagent)
  const activeAnimation = useGameStore((s) => s.activeAnimation)
  const currentId = useGameStore((s) => s.currentId)
  const shelfMode = useGameStore((s) => s.shelfMode)
  const setShelfMode = useGameStore((s) => s.setShelfMode)

  const visible = useMemo(() => {
    if (shelfMode === 'all' || !currentId) return [...reagents]
    const relevant = getRelevantReagentLabels(currentId)
    const filtered = reagents.filter((r) => relevant.has(r.label))
    return filtered.length > 0 ? filtered : [...reagents]
  }, [shelfMode, currentId])

  return (
    <section
      className="w-full border-t border-[var(--glass-edge)] bg-[var(--bench-deep)]/80 px-3 py-3 backdrop-blur-sm sm:px-5"
      aria-label="Reagent shelf"
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 pb-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Reagent shelf
        </h2>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-[var(--glass-edge)] bg-white/70 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setShelfMode('relevant')}
              className={`min-h-8 rounded-md px-2.5 ${
                shelfMode === 'relevant'
                  ? 'bg-[var(--accent)] font-medium text-white'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              Likely useful
            </button>
            <button
              type="button"
              onClick={() => setShelfMode('all')}
              className={`min-h-8 rounded-md px-2.5 ${
                shelfMode === 'all'
                  ? 'bg-[var(--accent)] font-medium text-white'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              All ({reagents.length})
            </button>
          </div>
        </div>
      </div>

      <p className="mx-auto mb-2 max-w-5xl text-[11px] text-[var(--ink-muted)]">
        {selectedLabel
          ? 'Selected — now tap the current molecule (or drag the bottle onto it).'
          : 'Tap a bottle to select, then tap the molecule — or drag onto the molecule.'}
      </p>

      <div className="relative mx-auto max-w-5xl">
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[var(--bench-deep)] to-transparent sm:hidden" />
        <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
          {visible.map((r) => (
            <ReagentBottle
              key={r.id}
              id={r.id}
              label={r.label}
              shortLabel={r.shortLabel}
              color={r.color}
              selected={selectedLabel === r.label}
              onHoverStart={() => setHoveredReagent(r.label)}
              onHoverEnd={() => setHoveredReagent(null)}
              onSelect={() => {
                if (activeAnimation) return
                onSelect(r.label)
              }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
