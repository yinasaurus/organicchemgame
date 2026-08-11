import { motion } from 'framer-motion'
import { useProgress } from '../../progress'
import { useTutor } from '../../tutor'
import { ChalkboardShell, StickyNote } from '../chalk'
import { useLabStore } from '../labStore'

export function ResultsScreen() {
  const result = useLabStore((s) => s.lastResult)
  const backToLabMenu = useLabStore((s) => s.backToLabMenu)
  const openLabModule = useLabStore((s) => s.openLabModule)
  const { xp, streak } = useProgress()
  const { feedback, recommendation, loadingFeedback } = useTutor(result)

  if (!result) {
    return (
      <ChalkboardShell>
        <div className="mx-auto flex min-h-svh max-w-lg flex-col items-center justify-center gap-4 px-4">
          <p className="font-[family-name:var(--font-chalk)] text-[var(--chalk-dim)]">
            No attempt logged yet.
          </p>
          <button type="button" onClick={backToLabMenu} className="chalk-btn-check">
            lab menu
          </button>
        </div>
      </ChalkboardShell>
    )
  }

  return (
    <ChalkboardShell mood={result.moduleId === 'titration' ? 'titration' : 'general'}>
      <div className="mx-auto flex min-h-svh w-full max-w-2xl flex-col px-4 py-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-coral)]">
              attempt log · {result.moduleTitle}
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-chalk)] text-3xl text-[var(--chalk-white)]">
              {result.correct ? 'nice work!' : 'good try — check the notes'}
            </h1>
            <p className="mt-2 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
              +{result.xpEarned} xp · total {xp} ·{' '}
              <span className="text-[var(--chalk-pink)]">streak {streak}</span>
            </p>
          </div>
          <StickyNote rotate={-3}>
            {feedback?.sticky ??
              (result.correct ? 'you nailed the observations!' : 'compare with the expected answer ↓')}
          </StickyNote>
        </div>

        {(feedback || loadingFeedback) && (
          <div className="chalk-dashed mt-5 p-4">
            <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-amber)]">
              coach note{loadingFeedback ? '…' : ''}
            </p>
            <p className="mt-1 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-white)]">
              {feedback?.coachNote ?? 'Looking over your attempt…'}
            </p>
            {feedback?.drill && (
              <p className="mt-2 font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-teal)]">
                next: {feedback.drill}
              </p>
            )}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="chalk-panel mt-6 p-5"
        >
          <p className="font-[family-name:var(--font-chalk)] text-xs text-[var(--chalk-dim)]">
            your conclusion
          </p>
          <p className="mt-1 font-[family-name:var(--font-chalk)] text-lg text-[var(--chalk-white)]">
            {result.studentSummary}
          </p>
          <p className="mt-4 font-[family-name:var(--font-chalk)] text-xs text-[var(--chalk-teal)]">
            expected answer
          </p>
          <p className="mt-1 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-white)]">
            {result.expectedSummary}
          </p>
        </motion.div>

        {result.details.length > 0 && (
          <div className="chalk-dashed mt-5 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="font-[family-name:var(--font-ui)] text-xs uppercase tracking-wide text-[var(--chalk-dim)]">
                <tr>
                  <th className="px-4 py-3 font-medium">check</th>
                  <th className="px-4 py-3 font-medium">yours</th>
                  <th className="px-4 py-3 font-medium">expected</th>
                </tr>
              </thead>
              <tbody className="font-[family-name:var(--font-ui)]">
                {result.details.map((d) => (
                  <tr key={d.label} className="border-t border-[var(--chalk-dim)]">
                    <td
                      className={`px-4 py-3 ${d.ok ? 'text-[var(--chalk-teal)]' : 'text-[var(--chalk-white)]'}`}
                    >
                      {d.label}
                    </td>
                    <td className="px-4 py-3 text-[var(--chalk-dim)]">{d.yours}</td>
                    <td className="px-4 py-3 text-[var(--chalk-dim)]">{d.expected}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-4 font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-amber)]">
          tip: {result.tip}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              if (result.moduleTitle === 'Random test') {
                useLabStore.getState().startChallenge()
              } else {
                openLabModule(result.moduleId)
              }
            }}
            className="chalk-btn-check"
          >
            {result.moduleTitle === 'Random test' ? 'new random test' : 'try again'}
          </button>
          {recommendation && recommendation.moduleId !== result.moduleId && (
            <button
              type="button"
              onClick={() => openLabModule(recommendation.moduleId)}
              className="chalk-btn-ghost"
            >
              try {recommendation.title} next →
            </button>
          )}
          <button type="button" onClick={backToLabMenu} className="chalk-btn-ghost">
            lab menu
          </button>
        </div>
      </div>
    </ChalkboardShell>
  )
}
