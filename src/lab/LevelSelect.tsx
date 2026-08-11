import { motion } from 'framer-motion'
import { useProgress } from '../progress'
import { ChalkboardShell, StickyNote, XpPill } from './chalk'
import { LEVEL_META, useLabStore, type ExamLevel } from './labStore'

const LEVELS: ExamLevel[] = ['n', 'o', 'a']

export function LevelSelect() {
  const setExamLevel = useLabStore((s) => s.setExamLevel)
  const goHome = useLabStore((s) => s.goHome)
  const { xp } = useProgress()

  return (
    <ChalkboardShell mood="apparatus">
      <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-4 py-10">
        <button
          type="button"
          onClick={goHome}
          className="mb-6 self-start font-[family-name:var(--font-chalk)] text-[15px] text-[var(--chalk-dim)]"
        >
          ← back
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-teal)]">
              virtual lab
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-chalk)] text-4xl text-[var(--chalk-white)]">
              which level are you?
            </h1>
            <p className="mt-3 max-w-md font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
              unlocks the right stations and tweaks how much hinting you get.
            </p>
          </div>
          <StickyNote>pick honestly — no stress!</StickyNote>
        </div>

        <div className="mt-10 grid gap-4">
          {LEVELS.map((id, i) => {
            const meta = LEVEL_META[id]
            return (
              <motion.button
                key={id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -2 }}
                onClick={() => setExamLevel(id)}
                className="chalk-dashed p-5 text-left"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-amber)]">
                    {meta.exam}
                  </span>
                  <span className="font-[family-name:var(--font-ui)] text-[10px] text-[var(--chalk-dim)]">
                    {meta.scaffolding}
                  </span>
                </div>
                <h2 className="mt-2 font-[family-name:var(--font-chalk)] text-2xl text-[var(--chalk-white)]">
                  {meta.title}
                </h2>
                <p className="mt-2 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
                  {meta.blurb}
                </p>
                <p className="mt-3 font-[family-name:var(--font-chalk)] text-[var(--chalk-coral)]">
                  continue →
                </p>
              </motion.button>
            )
          })}
        </div>

        <div className="mt-8 flex justify-center">
          <XpPill xp={xp} />
        </div>
      </div>
    </ChalkboardShell>
  )
}
