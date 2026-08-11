import { motion } from 'framer-motion'
import { useProgress } from '../progress'
import { ChalkboardShell, StickyNote, XpPill } from '../lab/chalk'
import { useLabStore } from '../lab/labStore'

export function HomeHub() {
  const setTrack = useLabStore((s) => s.setTrack)
  const { xp, streak } = useProgress()

  return (
    <ChalkboardShell mood="general">
      <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-4 py-10 sm:py-14">
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-teal)]">
              singapore · n / o / a-level
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-chalk)] text-5xl leading-tight text-[var(--chalk-white)] sm:text-6xl">
              chem lab
            </h1>
            <p className="mt-3 max-w-md font-[family-name:var(--font-ui)] text-base text-[var(--chalk-dim)]">
              chalkboard practice for practical exams — organic pathways on one side, virtual lab
              benches on the other.
            </p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <StickyNote rotate={-2}>practice stations or take a random test</StickyNote>
            <XpPill xp={xp} />
            <span className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-pink)]">
              streak: {streak} ◆
            </span>
          </div>
        </header>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setTrack('organic')}
            className="chalk-dashed p-7 text-left"
          >
            <span className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-coral)]">
              organic chemistry
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-chalk)] text-3xl text-[var(--chalk-white)]">
              synthesis route
            </h2>
            <p className="mt-3 font-[family-name:var(--font-ui)] text-sm leading-relaxed text-[var(--chalk-dim)]">
              build exam-style pathways — alcohols, alkenes, carbonyls, arenes, amino acids.
            </p>
            <p className="mt-6 font-[family-name:var(--font-chalk)] text-[var(--chalk-coral)]">
              open organic →
            </p>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setTrack('lab')}
            className="chalk-panel p-7 text-left"
          >
            <span className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-teal)]">
              practical lab
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-chalk)] text-3xl text-[var(--chalk-white)]">
              virtual lab
            </h2>
            <p className="mt-3 font-[family-name:var(--font-ui)] text-sm leading-relaxed text-[var(--chalk-dim)]">
              apparatus, titration, QA, gas tests, and planning — filtered by N / O / A level.
            </p>
            <p className="mt-6 font-[family-name:var(--font-chalk)] text-[var(--chalk-teal)]">
              open lab →
            </p>
          </motion.button>
        </div>
      </div>
    </ChalkboardShell>
  )
}
