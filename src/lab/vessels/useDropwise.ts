import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useReducedMotion } from 'framer-motion'
import { DROP_ML, quantizeMl } from './vesselTypes'

type Options = {
  onDrop: (amountMl: number) => void
  disabled?: boolean
  /** Hold stream interval (ms) */
  streamIntervalMs?: number
}

/**
 * Tap = one 0.05 mL drop; hold = stream of 0.05 mL ticks.
 */
export function useDropwise({ onDrop, disabled, streamIntervalMs }: Options) {
  const reduce = useReducedMotion()
  const [streaming, setStreaming] = useState(false)
  const onDropRef = useRef(onDrop)
  onDropRef.current = onDrop
  const holdTimer = useRef<number | null>(null)
  const streamTimer = useRef<number | null>(null)
  const didStream = useRef(false)

  const clear = useCallback(() => {
    if (holdTimer.current != null) window.clearTimeout(holdTimer.current)
    if (streamTimer.current != null) window.clearInterval(streamTimer.current)
    holdTimer.current = null
    streamTimer.current = null
    setStreaming(false)
  }, [])

  useEffect(() => () => clear(), [clear])

  const fireDrop = useCallback(() => {
    onDropRef.current(quantizeMl(DROP_ML))
  }, [])

  const begin = useCallback(() => {
    if (disabled) return
    didStream.current = false
    holdTimer.current = window.setTimeout(() => {
      didStream.current = true
      setStreaming(true)
      fireDrop()
      const interval = streamIntervalMs ?? (reduce ? 220 : 120)
      streamTimer.current = window.setInterval(() => {
        fireDrop()
      }, interval)
    }, 280)
  }, [disabled, fireDrop, reduce, streamIntervalMs])

  const end = useCallback(() => {
    const wasHold = didStream.current
    clear()
    if (!wasHold && !disabled) {
      fireDrop()
    }
  }, [clear, disabled, fireDrop])

  return {
    streaming,
    dropHandlers: {
      onPointerDown: (e: ReactPointerEvent) => {
        e.preventDefault()
        begin()
      },
      onPointerUp: end,
      onPointerCancel: end,
      onPointerLeave: end,
    },
    /** Keyboard / explicit single drop */
    addOneDrop: () => {
      if (!disabled) fireDrop()
    },
  }
}

export { DROP_ML, quantizeMl }
