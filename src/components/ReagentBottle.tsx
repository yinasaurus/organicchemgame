import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'

type Props = {
  id: string
  label: string
  shortLabel: string
  color: string
  selected?: boolean
  onHoverStart: () => void
  onHoverEnd: () => void
  onSelect: () => void
}

export function ReagentBottle({
  id,
  label,
  shortLabel,
  color,
  selected = false,
  onHoverStart,
  onHoverEnd,
  onSelect,
}: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    data: { reagentLabel: label },
  })

  const style = {
    transform: CSS.Translate.toString(transform),
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={[
        'flex min-h-11 w-[7.5rem] shrink-0 cursor-grab touch-manipulation flex-col items-center gap-1 rounded-xl border px-2 py-2 shadow-sm transition active:cursor-grabbing sm:w-36',
        selected
          ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent)]/30'
          : 'border-[var(--glass-edge)] bg-white/70 hover:border-[var(--accent)] hover:shadow-md',
      ].join(' ')}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      {...attributes}
      {...listeners}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`Reagent: ${label}. Tap to select, then tap the molecule — or drag onto the molecule.`}
    >
      <div className="pointer-events-none relative flex h-12 w-8 items-end justify-center">
        <div
          className="absolute top-0 h-2.5 w-3.5 rounded-t-sm border border-black/15"
          style={{ background: 'rgba(255,255,255,0.7)' }}
        />
        <div
          className="h-9 w-7 rounded-b-lg rounded-t-md border border-black/10"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,0.55) 0%, ${color}99 45%, ${color} 100%)`,
          }}
        />
      </div>
      <span className="pointer-events-none text-center text-[11px] font-medium leading-tight text-[var(--ink)] sm:text-xs">
        {shortLabel}
      </span>
    </div>
  )
}

/** Floating preview while dragging */
export function ReagentBottlePreview({
  shortLabel,
  color,
}: {
  shortLabel: string
  color: string
}) {
  return (
    <div className="flex w-32 flex-col items-center gap-1 rounded-xl border border-[var(--accent)] bg-white px-2 py-2 shadow-lg">
      <div className="relative flex h-12 w-8 items-end justify-center">
        <div
          className="absolute top-0 h-2.5 w-3.5 rounded-t-sm border border-black/15"
          style={{ background: 'rgba(255,255,255,0.7)' }}
        />
        <div
          className="h-9 w-7 rounded-b-lg rounded-t-md border border-black/10"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,0.55) 0%, ${color}99 45%, ${color} 100%)`,
          }}
        />
      </div>
      <span className="text-center text-[11px] font-medium leading-tight">{shortLabel}</span>
    </div>
  )
}
