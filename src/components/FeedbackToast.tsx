import { useGameStore } from '../state/gameStore'

export function FeedbackToast() {
  const feedback = useGameStore((s) => s.feedback)
  if (!feedback) return null

  const styles = {
    success: 'border-[var(--success)]/30 bg-[var(--success-soft)] text-[var(--success)]',
    error: 'border-[var(--error)]/30 bg-[var(--error-soft)] text-[var(--error)]',
    hint: 'border-[var(--warn)]/30 bg-[var(--warn-soft)] text-[var(--warn)]',
    info: 'border-[var(--glass-edge)] bg-white/90 text-[var(--ink)]',
  }[feedback.kind]

  return (
    <div
      role={feedback.kind === 'error' ? 'alert' : 'status'}
      aria-live={feedback.kind === 'error' ? 'assertive' : 'polite'}
      className={`mx-auto w-full max-w-2xl rounded-xl border px-4 py-3 text-left text-sm leading-snug shadow-sm ${styles}`}
    >
      {feedback.message}
    </div>
  )
}
