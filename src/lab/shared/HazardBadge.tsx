const HAZARDS: Record<string, { label: string; tip: string; color: string }> = {
  irritant: {
    label: 'Irritant',
    tip: 'May irritate eyes/skin — wear goggles.',
    color: '#f59e0b',
  },
  corrosive: {
    label: 'Corrosive',
    tip: 'Can burn skin — handle with care, never pipette by mouth.',
    color: '#ef4444',
  },
  toxic: {
    label: 'Toxic',
    tip: 'Harmful if swallowed/inhaled — fume cupboard if needed.',
    color: '#7c3aed',
  },
  flammable: {
    label: 'Flammable',
    tip: 'Keep away from naked flames.',
    color: '#f97316',
  },
}

type Props = {
  kind: keyof typeof HAZARDS
  className?: string
}

export function HazardBadge({ kind, className = '' }: Props) {
  const h = HAZARDS[kind]
  return (
    <span
      title={h.tip}
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-[family-name:var(--font-ui)] text-[9px] ${className}`}
      style={{ borderColor: h.color, color: h.color }}
    >
      ⚠ {h.label}
    </span>
  )
}
