type Props = {
  children: React.ReactNode
  className?: string
  rotate?: number
}

/** Amber sticky note with pin — for hints / feedback (not a mascot bubble) */
export function StickyNote({ children, className = '', rotate = 4 }: Props) {
  return (
    <div
      className={`relative max-w-[11rem] rounded-sm bg-[var(--chalk-amber)] px-3 py-2.5 font-[family-name:var(--font-chalk)] text-[13px] leading-snug text-[var(--sticky-ink)] shadow-[0_6px_14px_rgba(0,0,0,0.35)] ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <span
        className="absolute -top-2 left-4 h-3.5 w-3.5 rounded-full bg-[var(--sticky-pin)] shadow-[0_2px_4px_rgba(0,0,0,0.4)]"
        aria-hidden
      />
      {children}
    </div>
  )
}
