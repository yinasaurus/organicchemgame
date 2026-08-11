import type { ReactNode } from 'react'

type Props = {
  label?: string
  children: ReactNode
  className?: string
}

/** Dashed-border reagent shelf container */
export function DashedShelf({ label = 'shelf', children, className = '' }: Props) {
  return (
    <aside
      className={`chalk-dashed flex flex-col items-stretch gap-3 p-3 sm:items-center ${className}`}
    >
      <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-dim)]">{label}</p>
      {children}
    </aside>
  )
}

type BenchProps = {
  children: ReactNode
  className?: string
  sticky?: ReactNode
}

/** Main lab bench area with floor line */
export function ChalkBench({ children, className = '', sticky }: BenchProps) {
  return (
    <div className={`chalk-panel relative flex min-h-[16rem] flex-col items-center justify-end gap-8 px-4 pb-8 pt-6 sm:flex-row sm:justify-center sm:gap-14 ${className}`}>
      {sticky && <div className="absolute right-3 top-3 z-10 sm:right-4 sm:top-4">{sticky}</div>}
      <div
        className="pointer-events-none absolute inset-x-4 bottom-4 border-t-[1.5px] border-[var(--chalk-dim)]"
        aria-hidden
      />
      {children}
    </div>
  )
}
