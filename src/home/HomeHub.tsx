import { useState } from 'react'
import { motion } from 'framer-motion'
import type { ContentLevelFilter, TopicId } from '../data/types'
import { loadContentLevelFilter, saveContentLevelFilter } from '../lib/contentLevel'
import { getWeakTopics } from '../lib/topicStats'
import { useProgress } from '../progress'
import { ChalkboardShell, StickyNote, XpPill } from '../lab/chalk'
import { useLabStore } from '../lab/labStore'
import { syncHashFromUi } from '../routing/useHashRoutes'

const TOPIC_LABELS: Record<TopicId, string> = {
  alkanes: 'Alkanes',
  alkenes: 'Alkenes',
  halogenoalkanes: 'Halogenoalkanes',
  alcohols: 'Alcohols',
  carbonyls: 'Carbonyls',
  carboxylicAcids: 'Carboxylic acids',
  arenes: 'Arenes',
  amines: 'Amines & nitriles',
  aminoAcids: 'Amino acids',
  mixed: 'Mixed routes',
}

const ALL_TOPICS = Object.keys(TOPIC_LABELS) as TopicId[]

export function HomeHub() {
  const setTrack = useLabStore((s) => s.setTrack)
  const { xp, streak } = useProgress()
  const [filter, setFilter] = useState<ContentLevelFilter>(() => loadContentLevelFilter())
  const weak = getWeakTopics(ALL_TOPICS)

  function chooseFilter(next: ContentLevelFilter) {
    setFilter(next)
    saveContentLevelFilter(next)
  }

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
            <button
              type="button"
              onClick={() => {
                syncHashFromUi({ name: 'about' })
                window.location.hash = '#/about'
              }}
              className="min-h-11 font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-teal)] underline-offset-4 hover:underline"
            >
              about
            </button>
          </div>
        </header>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Syllabus level filter">
          {(['O', 'A', 'both'] as ContentLevelFilter[]).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => chooseFilter(opt)}
              className={`min-h-11 min-w-11 rounded-lg px-4 font-[family-name:var(--font-chalk)] text-base ${
                filter === opt
                  ? 'bg-[var(--chalk-teal)] text-[var(--board)]'
                  : 'border border-[var(--chalk-dim)]/50 text-[var(--chalk-dim)]'
              }`}
            >
              {opt === 'both' ? 'Both' : opt}
            </button>
          ))}
          <span className="self-center font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
            filters puzzles &amp; lab stations
          </span>
        </div>

        {weak.length > 0 && (
          <div className="mt-6 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
            <p className="font-[family-name:var(--font-chalk)] text-[var(--chalk-pink)]">weak topics</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {weak.map(({ topic, accuracy, stats }) => (
                <li
                  key={topic}
                  className="rounded border border-[var(--chalk-pink)]/40 px-3 py-1 text-[var(--chalk-white)]"
                >
                  {TOPIC_LABELS[topic]} ({stats.correct}/{stats.attempts},{' '}
                  {Math.round(accuracy * 100)}%)
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => {
              setTrack('organic')
              syncHashFromUi({ name: 'organic' })
            }}
            className="chalk-dashed min-h-11 p-7 text-left"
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
            onClick={() => {
              setTrack('lab')
              syncHashFromUi({ name: 'lab' })
            }}
            className="chalk-panel min-h-11 p-7 text-left"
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
