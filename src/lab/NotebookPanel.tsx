import { AnimatePresence, motion } from 'framer-motion'

type Props = {
  open: boolean
  onClose: () => void
  notes: string[]
  title?: string
}

export function NotebookPanel({ open, onClose, notes, title = 'lab notebook' }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close notebook"
            className="fixed inset-0 z-40 bg-black/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed bottom-0 right-0 z-50 flex max-h-[75svh] w-full max-w-md flex-col border border-[var(--chalk-dim)] bg-[var(--board-2)] shadow-2xl sm:bottom-4 sm:right-4 sm:max-h-[80svh] sm:rounded-[10px]"
            initial={{ y: '100%', opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '110%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            role="dialog"
            aria-label={title}
          >
            <div className="flex items-center justify-between border-b border-dashed border-[var(--chalk-dim)] px-5 py-4">
              <div>
                <p className="font-[family-name:var(--font-chalk)] text-[10px] text-[var(--chalk-coral)]">
                  peek allowed
                </p>
                <h2 className="font-[family-name:var(--font-chalk)] text-lg text-[var(--chalk-white)]">
                  {title}
                </h2>
              </div>
              <button type="button" onClick={onClose} className="chalk-btn-ghost">
                close
              </button>
            </div>
            <ul className="space-y-3 overflow-y-auto px-5 py-4 font-[family-name:var(--font-chalk)] text-sm leading-relaxed text-[var(--chalk-white)]">
              {notes.map((n) => (
                <li key={n} className="border-b border-dashed border-[var(--chalk-dim)] pb-2">
                  ✦ {n}
                </li>
              ))}
            </ul>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
