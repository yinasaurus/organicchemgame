type Props = {
  xp: number
  className?: string
}

/** Outlined amber XP pill/bar — not a filled gradient */
export function XpPill({ xp, className = '' }: Props) {
  const fill = Math.min(100, xp % 100 || (xp > 0 ? 8 : 0))
  return (
    <div
      className={`flex items-center gap-2 font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-amber)] ${className}`}
    >
      <span>{xp} xp</span>
      <div className="h-2 w-[5.5rem] overflow-hidden rounded-[5px] border-[1.5px] border-[var(--chalk-amber)] bg-transparent">
        <div className="h-full bg-[var(--chalk-amber)] transition-all" style={{ width: `${fill}%` }} />
      </div>
    </div>
  )
}
