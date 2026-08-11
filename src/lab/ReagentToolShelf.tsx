import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { IconBeaker, IconBottle, IconDropper, IconTestTube } from './chalk/ChalkIcons'

export type ShelfItem = {
  id: string
  label: string
  emoji: string
  color: string
}

export const LAB_SHELF_ITEMS: ShelfItem[] = [
  { id: 'acid', label: 'HCl (aq)', emoji: 'bottle', color: 'var(--chalk-teal)' },
  { id: 'indicator', label: 'phenolph.', emoji: 'dropper', color: 'var(--chalk-pink)' },
  { id: 'water', label: 'distilled H₂O', emoji: 'bottle', color: 'var(--chalk-dim)' },
  { id: 'litmus', label: 'litmus', emoji: 'beaker', color: 'var(--chalk-amber)' },
  { id: 'bunsen', label: 'Bunsen', emoji: 'tube', color: 'var(--chalk-coral)' },
]

function iconFor(item: ShelfItem) {
  if (item.emoji === 'dropper') return <IconDropper liquid={item.color} />
  if (item.emoji === 'beaker') return <IconBeaker />
  if (item.emoji === 'tube') return <IconTestTube liquid={item.color} />
  return <IconBottle liquid={item.color} />
}

export function ShelfBottle({ item }: { item: ShelfItem }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
    data: { item },
  })
  return (
    <button
      ref={setNodeRef}
      type="button"
      style={{
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.35 : 1,
        zIndex: isDragging ? 20 : 1,
      }}
      className="flex w-full touch-none flex-col items-center gap-1 rounded-lg px-1 py-1"
      aria-label={`Drag ${item.label} onto the flask`}
      {...listeners}
      {...attributes}
    >
      {iconFor(item)}
      <span className="text-center font-[family-name:var(--font-ui)] text-[11px] text-[var(--chalk-dim)]">
        {item.label}
      </span>
    </button>
  )
}

export function ShelfBottlePreview({ item }: { item: ShelfItem }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-[var(--chalk-teal)] bg-[var(--board)] px-2 py-1 shadow-lg">
      {iconFor(item)}
      <span className="text-[11px] text-[var(--chalk-white)]">{item.label}</span>
    </div>
  )
}
