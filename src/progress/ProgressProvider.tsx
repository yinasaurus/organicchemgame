import { useEffect, type ReactNode } from 'react'
import { flushProgressSave, useProgressStore } from './progressStore'

type Props = { children: ReactNode }

/** Hydrate progress once on app load; flush pending writes on tab close */
export function ProgressProvider({ children }: Props) {
  const hydrate = useProgressStore((s) => s.hydrate)
  const hydrated = useProgressStore((s) => s.hydrated)

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  useEffect(() => {
    const onHide = () => flushProgressSave()
    window.addEventListener('pagehide', onHide)
    window.addEventListener('beforeunload', onHide)
    return () => {
      window.removeEventListener('pagehide', onHide)
      window.removeEventListener('beforeunload', onHide)
      flushProgressSave()
    }
  }, [])

  if (!hydrated) {
    return (
      <div className="chalk-theme flex min-h-svh items-center justify-center font-[family-name:var(--font-chalk)] text-[var(--chalk-dim)]">
        loading chalkboard…
      </div>
    )
  }

  return <>{children}</>
}
