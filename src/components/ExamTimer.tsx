import { useEffect, useState } from 'react'
import { useGameStore } from '../state/gameStore'

export function ExamTimer() {
  const mode = useGameStore((s) => s.mode)
  const examEndsAt = useGameStore((s) => s.examEndsAt)
  const failExamTimeout = useGameStore((s) => s.failExamTimeout)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (mode !== 'exam' || !examEndsAt) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [mode, examEndsAt])

  useEffect(() => {
    if (mode !== 'exam' || !examEndsAt) return
    if (now >= examEndsAt) failExamTimeout()
  }, [mode, examEndsAt, now, failExamTimeout])

  if (mode !== 'exam' || !examEndsAt) return null

  const remaining = Math.max(0, Math.ceil((examEndsAt - now) / 1000))
  const urgent = remaining <= 15

  return (
    <span
      role="timer"
      aria-live={urgent ? 'assertive' : 'polite'}
      aria-label={`${remaining} seconds remaining`}
      className={`font-[family-name:var(--font-mono)] text-sm font-semibold tabular-nums ${
        urgent ? 'text-[var(--error)]' : 'text-[var(--ink)]'
      }`}
    >
      {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
    </span>
  )
}
