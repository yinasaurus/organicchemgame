import { useEffect, useState } from 'react'
import { getCompound } from '../data/reactions'
import { useGameStore } from '../state/gameStore'
import { aiOrganicHint, fetchAiStatus, getAiEnabled } from '../tutor'

export function FeedbackToast() {
  const feedback = useGameStore((s) => s.feedback)
  const puzzle = useGameStore((s) => s.puzzle)
  const currentId = useGameStore((s) => s.currentId)
  const lastTriedReagent = useGameStore((s) => s.lastTriedReagent)
  const [hint, setHint] = useState<{ hint: string; concept: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [offlineNote, setOfflineNote] = useState<string | null>(null)

  useEffect(() => {
    setHint(null)
    setOfflineNote(null)
    setLoading(false)
  }, [feedback?.message, feedback?.kind])

  if (!feedback) return null

  const styles = {
    success: 'border-[var(--success)]/30 bg-[var(--success-soft)] text-[var(--success)]',
    error: 'border-[var(--error)]/30 bg-[var(--error-soft)] text-[var(--error)]',
    hint: 'border-[var(--warn)]/30 bg-[var(--warn-soft)] text-[var(--warn)]',
    info: 'border-[var(--glass-edge)] bg-white/90 text-[var(--ink)]',
  }[feedback.kind]

  const showAi =
    feedback.kind === 'error' && puzzle && currentId && lastTriedReagent

  async function askCoach() {
    if (!puzzle || !currentId || !lastTriedReagent) return
    setLoading(true)
    setHint(null)
    setOfflineNote(null)
    try {
      if (!getAiEnabled()) throw new Error('off')
      const status = await fetchAiStatus()
      if (!status.configured) throw new Error('off')
      const start = getCompound(puzzle.startId)
      const target = getCompound(puzzle.targetId)
      const current = getCompound(currentId)
      const r = await aiOrganicHint({
        startCompound: start?.name ?? puzzle.startId,
        targetCompound: target?.name ?? puzzle.targetId,
        currentCompound: current?.name ?? currentId,
        triedReagent: lastTriedReagent,
        wrongMessage: feedback!.message,
        topic: puzzle.topic,
      })
      setHint(r)
    } catch {
      setOfflineNote(
        'Tip: check the functional group and whether this reagent fits the step — or tap the built-in hint.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      role={feedback.kind === 'error' ? 'alert' : 'status'}
      aria-live={feedback.kind === 'error' ? 'assertive' : 'polite'}
      className={`mx-auto w-full max-w-2xl rounded-xl border px-4 py-3 text-left text-sm leading-snug shadow-sm ${styles}`}
    >
      <p>{feedback.message}</p>
      {showAi && (
        <div className="mt-2 border-t border-current/15 pt-2">
          <button
            type="button"
            onClick={() => void askCoach()}
            disabled={loading}
            className="text-xs font-semibold underline decoration-dashed underline-offset-2 disabled:opacity-60"
          >
            {loading ? 'getting a tip…' : 'get a tip'}
          </button>
          {hint && (
            <div className="mt-2 space-y-1 text-xs opacity-90">
              <p>
                <span className="font-semibold">AI tip:</span> {hint.hint}
              </p>
              {hint.concept && <p className="opacity-80">{hint.concept}</p>}
            </div>
          )}
          {offlineNote && <p className="mt-2 text-xs opacity-80">{offlineNote}</p>}
        </div>
      )}
    </div>
  )
}
