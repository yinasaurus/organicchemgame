type Entry = { id: string; action: string; observation: string }

type Props = {
  entries: Entry[]
  title?: string
  emptyHint?: string
}

export function ObservationLog({
  entries,
  title = 'observations',
  emptyHint = 'run the experiment — notes fill in as you go.',
}: Props) {
  return (
    <div className="chalk-dashed p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-white)]">
          {title}
        </h2>
        <span className="font-[family-name:var(--font-ui)] text-[10px] uppercase tracking-wide text-[var(--chalk-dim)]">
          auto-fill
        </span>
      </div>
      {entries.length === 0 ? (
        <p className="font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">{emptyHint}</p>
      ) : (
        <ol className="max-h-48 space-y-2 overflow-y-auto text-xs sm:max-h-64">
          {entries.map((e, i) => (
            <li key={e.id} className="border-b border-dashed border-[var(--chalk-dim)] pb-2 last:border-0">
              <p className="font-[family-name:var(--font-chalk)] text-[var(--chalk-teal)]">
                {i + 1}. {e.action}
              </p>
              <p className="mt-0.5 font-[family-name:var(--font-ui)] text-[var(--chalk-dim)]">
                → {e.observation}
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
