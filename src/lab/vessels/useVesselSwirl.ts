import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { useVesselStore } from './vesselStore'

/**
 * Circular drag around a vessel sets swirling; releasing clears it.
 */
export function useVesselSwirl(vesselId: string) {
  const setSwirling = useVesselStore((s) => s.setSwirling)
  const toggleSwirl = useVesselStore((s) => s.toggleSwirl)
  const isSwirling = useVesselStore((s) => s.vessels[vesselId]?.isSwirling ?? false)

  const origin = useRef<{ x: number; y: number } | null>(null)
  const lastAngle = useRef<number | null>(null)
  const accum = useRef(0)

  const onPointerDown = useCallback(
    (e: ReactPointerEvent) => {
      const el = e.currentTarget as HTMLElement
      const rect = el.getBoundingClientRect()
      origin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      lastAngle.current = Math.atan2(e.clientY - origin.current.y, e.clientX - origin.current.x)
      accum.current = 0
      el.setPointerCapture?.(e.pointerId)
    },
    [],
  )

  const onPointerMove = useCallback(
    (e: ReactPointerEvent) => {
      if (!origin.current || lastAngle.current == null) return
      const ang = Math.atan2(e.clientY - origin.current.y, e.clientX - origin.current.x)
      let delta = ang - lastAngle.current
      if (delta > Math.PI) delta -= Math.PI * 2
      if (delta < -Math.PI) delta += Math.PI * 2
      lastAngle.current = ang
      accum.current += Math.abs(delta)
      const speed = Math.min(1, accum.current / (Math.PI * 1.2) + Math.abs(delta) * 2)
      if (accum.current > 0.35) {
        setSwirling(vesselId, true, speed)
      }
    },
    [setSwirling, vesselId],
  )

  const onPointerUp = useCallback(
    (e: ReactPointerEvent) => {
      origin.current = null
      lastAngle.current = null
      accum.current = 0
      setSwirling(vesselId, false)
      try {
        ;(e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId)
      } catch {
        /* ignore */
      }
    },
    [setSwirling, vesselId],
  )

  return {
    isSwirling,
    swirlHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
    toggleSwirl: () => toggleSwirl(vesselId),
  }
}
