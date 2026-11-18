import { useState } from 'react'
import { aiCoachObservation, fetchAiStatus, getAiEnabled } from '../../tutor'
import { useProgress } from '../../progress'

type Props = {
  /** Latest raw observation text from the student (or notebook draft) */
  draftHint?: string
  context: string
}

/**
 * Optional SEAB-style observation rewriter. Never changes module scoring —
 * coaching only. Falls back to a local tip if AI is off / unconfigured.
 */
export function ObservationCoach({ draftHint = '', context }: Props) {
  const { level } = useProgress()
  const [text, setText] = useState(draftHint)
  const [result, setResult] = useState<{
    rewritten: string
    score: number
    tips: string[]
    source: 'ai' | 'tip'
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [note, setNote] = useState<string | null>(null)

  async function coach() {
    const studentObservation = text.trim()
    if (studentObservation.length < 3) {
      setNote('Type what you saw first (colour, ppt, gas…).')
      return
    }
    setLoading(true)
    setNote(null)
    setResult(null)
    try {
      if (!getAiEnabled()) throw new Error('AI disabled')
      const status = await fetchAiStatus()
      if (!status.configured) throw new Error('not configured')
      const r = await aiCoachObservation({
        level,
        studentObservation,
        context,
      })
      setResult({ ...r, source: 'ai' })
    } catch {
      setNote(
        'Tip: name the colour and what formed (ppt / solution / gas), then say if it dissolves in excess — e.g. “white ppt, soluble in excess NaOH”.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="chalk-dashed p-4">
      <p className="font-[family-name:var(--font-chalk)] text-[13px] text-[var(--chalk-amber)]">
        observation coach
      </p>
      <p className="mt-1 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
        practise writing what you see like in the exam
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="e.g. blue precipitate formed, then dissolved with more NH₃"
        className="mt-2 w-full rounded-lg border border-[var(--chalk-dim)] bg-transparent px-3 py-2 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-white)] outline-none focus:border-[var(--chalk-teal)]"
      />
      <button
        type="button"
        onClick={() => void coach()}
        disabled={loading}
        className="chalk-btn-ghost mt-2 disabled:opacity-60"
      >
        {loading ? 'rewriting…' : 'polish my wording'}
      </button>
      {note && (
        <p className="mt-2 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-coral)]">
          {note}
        </p>
      )}
      {result && (
        <div className="mt-3 space-y-2">
          <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-teal)]">
            rewrite · clarity {result.score}/10
          </p>
          <p className="font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-white)]">
            <span className="font-semibold">
              {result.source === 'ai' ? 'AI tip:' : 'Tip:'}
            </span>{' '}
            {result.rewritten}
          </p>
          {result.tips.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
              {result.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
