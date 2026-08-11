import { useEffect, useRef } from 'react'
import { useGameStore } from '../state/gameStore'

export function HowToPlay() {
  const open = useGameStore((s) => s.howToOpen)
  const dismissHowTo = useGameStore((s) => s.dismissHowTo)
  const startRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    startRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissHowTo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, dismissHowTo])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--ink)]/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-title"
      onClick={() => dismissHowTo()}
    >
      <div
        className="max-h-[85svh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[var(--glass)] p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="howto-title" className="text-xl font-bold text-[var(--ink)]">
          How to revise with Synthesis Route
        </h2>
        <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-[var(--ink-muted)]">
          <li>
            Pick a <strong className="text-[var(--ink)]">topic</strong> and a start → target puzzle
            (like an “outline a synthesis” question).
          </li>
          <li>
            <strong className="text-[var(--ink)]">Tap</strong> a reagent bottle to apply it, or{' '}
            <strong className="text-[var(--ink)]">drag</strong> it onto the molecule. Works on phone
            and laptop.
          </li>
          <li>
            Wrong answers explain the <strong className="text-[var(--ink)]">misconception</strong>{' '}
            (e.g. tertiary alcohols don’t oxidize; aqueous vs ethanolic KOH).
          </li>
          <li>
            Use <strong className="text-[var(--ink)]">Practice</strong> for drilling,{' '}
            <strong className="text-[var(--ink)]">Exam</strong> for timed mark-scheme style, and{' '}
            <strong className="text-[var(--ink)]">Spaced</strong> for weak spots.
          </li>
          <li>
            Toggle <strong className="text-[var(--ink)]">Mechanism</strong> for curly-arrow style
            notes. Switch skeletal / displayed / structural formulas anytime.
          </li>
        </ol>
        <p className="mt-4 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs text-[var(--accent)]">
          Tip: conditions match Singapore H2 A-level wording — e.g. “NaOH(aq), heat under reflux”.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            ref={startRef}
            type="button"
            onClick={dismissHowTo}
            className="min-h-11 flex-1 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Start revising
          </button>
          <button
            type="button"
            onClick={dismissHowTo}
            className="min-h-11 rounded-xl border border-[var(--glass-edge)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--ink)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
