import { useState } from 'react'
import { useProgress } from '../progress'
import { useLabStore } from './labStore'

type Props = {
  open: boolean
  onClose: () => void
}

export function LabSettings({ open, onClose }: Props) {
  const { studentId, level, xp, streak, resetProgress, lastPlayedDate } = useProgress()
  const clearExamLevel = useLabStore((s) => s.clearExamLevel)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!open) return null

  async function handleReset() {
    setBusy(true)
    try {
      await resetProgress()
      clearExamLevel()
      setConfirming(false)
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close settings"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label="Lab settings"
        className="relative z-10 w-full max-w-md border-[1.5px] border-[var(--chalk-dim)] bg-[var(--board-2)] p-5 shadow-2xl sm:rounded-[10px]"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-chalk)] text-xl text-[var(--chalk-white)]">
            settings
          </h2>
          <button type="button" onClick={onClose} className="chalk-btn-ghost">
            close
          </button>
        </div>

        <dl className="chalk-dashed space-y-2 px-4 py-3 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--chalk-dim)]">student id</dt>
            <dd className="max-w-[12rem] truncate font-mono text-xs text-[var(--chalk-white)]">
              {studentId}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--chalk-dim)]">level</dt>
            <dd className="font-[family-name:var(--font-chalk)] text-[var(--chalk-amber)]">
              {level ?? 'not set'}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--chalk-dim)]">xp / streak</dt>
            <dd className="text-[var(--chalk-white)]">
              {xp} · <span className="text-[var(--chalk-pink)]">🔥 {streak}</span>
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--chalk-dim)]">last played</dt>
            <dd className="text-[var(--chalk-white)]">{lastPlayedDate || '—'}</dd>
          </div>
        </dl>

        <p className="mt-4 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
          saved on this device. reset clears xp, streak, level, and mistake logs.
        </p>

        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="mt-4 w-full chalk-btn-check"
          >
            reset progress
          </button>
        ) : (
          <div className="mt-4 space-y-2 chalk-dashed p-3">
            <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-coral)]">
              wipe all lab progress on this device?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleReset()}
                className="min-h-10 flex-1 chalk-btn-check disabled:opacity-60"
              >
                {busy ? 'resetting…' : 'yes, reset'}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="chalk-btn-ghost flex-1">
                cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
