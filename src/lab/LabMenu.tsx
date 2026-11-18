import { useState } from 'react'
import { useProgress } from '../progress'
import { useTutor } from '../tutor'
import { ChalkboardShell, StickyNote, XpPill } from './chalk'
import { LabSettings } from './LabSettings'
import { syncHashFromUi } from '../routing/useHashRoutes'
import {
  LEVEL_META,
  modulesForLevel,
  useLabStore,
  type ExamLevel,
} from './labStore'

export function LabMenu() {
  const openLabModule = useLabStore((s) => s.openLabModule)
  const goHome = useLabStore((s) => s.goHome)
  const clearExamLevel = useLabStore((s) => s.clearExamLevel)
  const playMode = useLabStore((s) => s.playMode)
  const setPlayMode = useLabStore((s) => s.setPlayMode)
  const startChallenge = useLabStore((s) => s.startChallenge)
  const { examLevel, xp, streak, getModuleProgress } = useProgress()
  const { recommendation, loadingRecommend } = useTutor()
  const [settingsOpen, setSettingsOpen] = useState(false)

  if (!examLevel) return null

  const modules = modulesForLevel(examLevel as ExamLevel)
  const meta = LEVEL_META[examLevel as ExamLevel]

  const tip =
    playMode === 'test'
      ? 'mixed questions — no picking stations'
      : recommendation
        ? `try ${recommendation.title} next`
        : examLevel === 'n'
          ? 'start with apparatus — scale reading is gold!'
          : examLevel === 'o'
            ? 'try titration or cation tests today'
            : 'planning practice is a great warm-up'

  return (
    <ChalkboardShell mood="general">
      <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-4 py-8 sm:py-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-3 flex flex-wrap gap-4 font-[family-name:var(--font-chalk)] text-[15px]">
              <button
                type="button"
                onClick={() => {
                  goHome()
                  syncHashFromUi({ name: 'home' })
                }}
                className="min-h-11 text-[var(--chalk-dim)]"
              >
                ← back
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="text-[var(--chalk-dim)] underline decoration-dashed underline-offset-4"
              >
                settings
              </button>
            </div>
            <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-teal)]">
              {meta.exam}
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-chalk)] text-4xl text-[var(--chalk-white)]">
              {meta.title.toLowerCase()} lab
            </h1>
            <p className="mt-3 max-w-lg font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
              {meta.blurb}
            </p>
            <button
              type="button"
              onClick={clearExamLevel}
              className="mt-3 font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-coral)]"
            >
              change level
            </button>
          </div>
          <div className="flex flex-col items-end gap-2">
            <StickyNote rotate={3}>{tip}</StickyNote>
            <XpPill xp={xp} />
            <span className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-pink)]">
              streak: {streak} ◆
            </span>
          </div>
        </header>

        <div
          className="mt-6 inline-flex w-full max-w-md rounded-xl border border-[var(--chalk-dim)] p-1 sm:w-auto"
          role="tablist"
          aria-label="Lab mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={playMode === 'practice'}
            onClick={() => setPlayMode('practice')}
            className={`min-h-10 flex-1 rounded-lg px-4 font-[family-name:var(--font-chalk)] text-sm sm:flex-none ${
              playMode === 'practice'
                ? 'bg-[var(--chalk-teal)]/20 text-[var(--chalk-teal)]'
                : 'text-[var(--chalk-dim)]'
            }`}
          >
            practice
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={playMode === 'test'}
            onClick={() => setPlayMode('test')}
            className={`min-h-10 flex-1 rounded-lg px-4 font-[family-name:var(--font-chalk)] text-sm sm:flex-none ${
              playMode === 'test'
                ? 'bg-[var(--chalk-coral)]/20 text-[var(--chalk-coral)]'
                : 'text-[var(--chalk-dim)]'
            }`}
          >
            random test
          </button>
        </div>

        {playMode === 'test' ? (
          <section className="chalk-panel mt-8 max-w-xl p-6">
            <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-coral)]">
              random test
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-chalk)] text-2xl text-[var(--chalk-white)]">
              mixed challenge
            </h2>
            <p className="mt-2 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
              5 random questions from your level — or jump into a surprise hands-on station. Great
              when you want a check, not a free roam.
            </p>
            <button
              type="button"
              onClick={startChallenge}
              className="chalk-btn-check mt-5 w-full py-3 sm:w-auto sm:px-8"
            >
              start random test →
            </button>
          </section>
        ) : (
          <>
            {recommendation && (
              <button
                type="button"
                onClick={() => openLabModule(recommendation.moduleId)}
                className="chalk-dashed mt-6 w-full p-4 text-left transition hover:-translate-y-0.5"
              >
                <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-amber)]">
                  suggested next{loadingRecommend ? '…' : ''}
                </p>
                <p className="mt-1 font-[family-name:var(--font-chalk)] text-xl text-[var(--chalk-white)]">
                  {recommendation.title}
                </p>
                <p className="mt-1 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
                  {recommendation.reason}
                </p>
                <p className="mt-2 font-[family-name:var(--font-chalk)] text-[var(--chalk-coral)]">
                  start this →
                </p>
              </button>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {modules.map((m) => {
                const locked = m.status === 'soon'
                const mp = getModuleProgress(m.id)
                const isPick = recommendation?.moduleId === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => openLabModule(m.id)}
                    className={`p-5 text-left transition hover:-translate-y-0.5 ${
                      locked ? 'chalk-dashed opacity-75' : 'chalk-panel'
                    } ${isPick ? 'ring-1 ring-[var(--chalk-amber)]' : ''}`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-[family-name:var(--font-chalk)] text-xs ${
                          locked ? 'text-[var(--chalk-dim)]' : 'text-[var(--chalk-amber)]'
                        }`}
                      >
                        {locked ? 'coming soon' : 'ready'}
                      </span>
                      <span className="font-[family-name:var(--font-ui)] text-[10px] text-[var(--chalk-dim)]">
                        {m.syllabusTag}
                      </span>
                    </div>
                    <h2 className="mt-2 font-[family-name:var(--font-chalk)] text-xl text-[var(--chalk-white)]">
                      {m.title.toLowerCase()}
                    </h2>
                    <p className="mt-2 font-[family-name:var(--font-ui)] text-sm leading-relaxed text-[var(--chalk-dim)]">
                      {m.blurb}
                    </p>
                    {!locked && mp.attempts > 0 && (
                      <p className="mt-2 font-[family-name:var(--font-ui)] text-[11px] text-[var(--chalk-teal)]">
                        {mp.correct}/{mp.attempts} clear
                      </p>
                    )}
                    <p className="mt-3 font-[family-name:var(--font-chalk)] text-[var(--chalk-coral)]">
                      {locked ? "see what's next →" : 'enter bench →'}
                    </p>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>
      <LabSettings open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </ChalkboardShell>
  )
}
