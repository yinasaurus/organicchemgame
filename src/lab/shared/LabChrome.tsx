import type { ReactNode } from 'react'
import { useProgress } from '../../progress'
import { ChalkboardShell, type ScribbleMood } from '../chalk'
import { XpPill } from '../chalk/XpPill'
import { useLabStore } from '../labStore'

type Props = {
  title: string
  subtitle?: string
  mood?: ScribbleMood
  onBack?: () => void
  backLabel?: string
  rightSlot?: ReactNode
  children?: ReactNode
}

export function LabChrome({
  title,
  subtitle,
  mood = 'general',
  onBack,
  backLabel = '← back',
  rightSlot,
  children,
}: Props) {
  const { xp, streak } = useProgress()
  const backToLabMenu = useLabStore((s) => s.backToLabMenu)
  const back = onBack ?? backToLabMenu

  return (
    <ChalkboardShell mood={mood}>
      <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-4 py-4 sm:px-6 sm:py-5">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 font-[family-name:var(--font-chalk)]">
          <button
            type="button"
            onClick={back}
            className="text-[15px] text-[var(--chalk-dim)] hover:text-[var(--chalk-white)]"
          >
            {backLabel}
          </button>
          <div className="text-center">
            <h1 className="text-[22px] leading-tight text-[var(--chalk-white)]">{title}</h1>
            {subtitle && (
              <p className="font-[family-name:var(--font-ui)] text-[11px] text-[var(--chalk-dim)]">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <XpPill xp={xp} />
            <span className="text-[13px] text-[var(--chalk-pink)]">streak: {streak} ◆</span>
            {rightSlot}
          </div>
        </header>
        {children}
      </div>
    </ChalkboardShell>
  )
}
