type IconProps = { className?: string; liquid?: string }

const stroke = 'var(--chalk-white)'
const sw = 1.4

/** Hand-drawn chalk line-art lab icons */
export function IconBottle({ className = 'h-11 w-8', liquid = 'var(--chalk-teal)' }: IconProps) {
  return (
    <svg viewBox="0 0 34 46" className={className} aria-hidden>
      <path
        d="M10 4 L10 16 L4 40 Q4 44 8 44 L26 44 Q30 44 30 40 L24 16 L24 4"
        fill="none"
        stroke={stroke}
        strokeWidth={sw}
      />
      <path d="M9 30 L25 30" stroke={liquid} strokeWidth="1.2" />
      <rect x="7" y="2" width="20" height="4" rx="1" fill="none" stroke={stroke} strokeWidth="1.2" />
    </svg>
  )
}

export function IconDropper({ className = 'h-11 w-8', liquid = 'var(--chalk-amber)' }: IconProps) {
  return (
    <svg viewBox="0 0 30 46" className={className} aria-hidden>
      <rect x="9" y="4" width="12" height="10" fill="none" stroke={stroke} strokeWidth="1.3" />
      <path
        d="M9 14 L9 40 Q9 44 13 44 L17 44 Q21 44 21 40 L21 14"
        fill="none"
        stroke={stroke}
        strokeWidth="1.3"
      />
      <rect x="10" y="24" width="10" height="16" fill="none" stroke={liquid} strokeWidth="1" />
    </svg>
  )
}

export function IconTestTube({ className = 'h-10 w-7', liquid }: IconProps) {
  return (
    <svg viewBox="0 0 30 40" className={className} aria-hidden>
      <line x1="15" y1="2" x2="15" y2="14" stroke={stroke} strokeWidth="1.3" />
      <path
        d="M9 14 L9 34 Q9 38 15 38 Q21 38 21 34 L21 14"
        fill="none"
        stroke={stroke}
        strokeWidth="1.3"
      />
      {liquid && (
        <path d="M10 26 L10 34 Q10 36 15 36 Q20 36 20 34 L20 26 Z" fill={liquid} opacity="0.55" />
      )}
      <line x1="8" y1="20" x2="22" y2="20" stroke="var(--chalk-dim)" strokeWidth="0.8" />
    </svg>
  )
}

export function IconBeaker({ className = 'h-10 w-8' }: IconProps) {
  return (
    <svg viewBox="0 0 26 30" className={className} aria-hidden>
      <path d="M6 2 L20 2 L20 8 L24 28 L2 28 Z" fill="none" stroke={stroke} strokeWidth="1.2" />
    </svg>
  )
}

export function IconBurette({ className = 'h-44 w-14', dripping }: IconProps & { dripping?: boolean }) {
  return (
    <svg viewBox="0 0 60 200" className={className} aria-hidden>
      <rect x="10" y="4" width="8" height="14" fill="none" stroke={stroke} strokeWidth={sw} />
      <rect x="4" y="18" width="20" height="130" rx="3" fill="none" stroke={stroke} strokeWidth={sw} />
      <line x1="4" y1="40" x2="10" y2="40" stroke="var(--chalk-dim)" strokeWidth="1" />
      <line x1="4" y1="70" x2="10" y2="70" stroke="var(--chalk-dim)" strokeWidth="1" />
      <line x1="4" y1="100" x2="10" y2="100" stroke="var(--chalk-dim)" strokeWidth="1" />
      <line x1="4" y1="130" x2="10" y2="130" stroke="var(--chalk-dim)" strokeWidth="1" />
      <path d="M10 148 L18 148 L14 162 Z" fill="none" stroke={stroke} strokeWidth={sw} />
      <circle cx="14" cy="172" r="2.2" fill={dripping ? 'var(--chalk-teal)' : 'var(--chalk-dim)'} />
      {dripping && <line x1="14" y1="176" x2="14" y2="188" stroke="var(--chalk-teal)" strokeWidth="1.2" />}
    </svg>
  )
}

export function IconConicalFlask({
  className = 'h-32 w-28',
  liquidColor = 'var(--chalk-pink)',
  liquidOpacity = 0.55,
}: IconProps & { liquidColor?: string; liquidOpacity?: number }) {
  return (
    <svg viewBox="0 0 110 130" className={className} aria-hidden>
      <path
        d="M46 6 L46 42 L18 108 Q14 118 26 118 L84 118 Q96 118 92 108 L64 42 L64 6"
        fill="none"
        stroke={stroke}
        strokeWidth="1.6"
      />
      <path
        d="M22 100 Q55 92 88 100 L84 108 Q55 116 26 108 Z"
        fill={liquidColor}
        opacity={liquidOpacity}
        stroke="none"
      />
      <rect x="43" y="2" width="24" height="6" rx="1" fill="none" stroke={stroke} strokeWidth="1.3" />
    </svg>
  )
}

export function IconThermometer({ className = 'h-36 w-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 160" className={className} aria-hidden>
      <rect x="16" y="8" width="8" height="100" rx="4" fill="none" stroke={stroke} strokeWidth="1.4" />
      <circle cx="20" cy="130" r="14" fill="none" stroke={stroke} strokeWidth="1.4" />
      <rect x="18" y="50" width="4" height="80" fill="var(--chalk-coral)" opacity="0.7" />
    </svg>
  )
}

export function ApparatusLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-1 text-center font-[family-name:var(--font-chalk)] text-[13px] text-[var(--chalk-teal)]">
      {children}
    </p>
  )
}
