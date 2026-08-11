import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

type Props = {
  volumeAdded: number
  onAddDrop: (amount: number) => void
  disabled?: boolean
}

/** Interactive chalk-line burette — hold/drag tap to drip */
export function Burette({ volumeAdded, onAddDrop, disabled }: Props) {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(0)
  const [dripping, setDripping] = useState(false)
  const rateRef = useRef(0.35)
  const onAddDropRef = useRef(onAddDrop)
  onAddDropRef.current = onAddDrop

  useEffect(() => {
    if (!dripping || disabled) return
    const id = window.setInterval(() => {
      const amount = 0.08 + rateRef.current * 0.22
      onAddDropRef.current(amount)
    }, reduce ? 220 : 110)
    return () => window.clearInterval(id)
  }, [dripping, disabled, reduce])

  const reading = Math.max(0, 50 - volumeAdded)

  function begin(rate: number) {
    if (disabled) return
    rateRef.current = rate
    setOpen(rate)
    setDripping(true)
  }

  function end() {
    setDripping(false)
    setOpen(0)
  }

  return (
    <div className="relative flex flex-col items-center select-none">
      <div className="relative">
        <svg viewBox="0 0 60 200" className="h-52 w-14 sm:h-56 sm:w-16" aria-hidden>
          <rect
            x="10"
            y="4"
            width="8"
            height="14"
            fill="none"
            stroke="var(--chalk-white)"
            strokeWidth="1.4"
          />
          <rect
            x="4"
            y="18"
            width="20"
            height="130"
            rx="3"
            fill="none"
            stroke="var(--chalk-white)"
            strokeWidth="1.4"
          />
          <rect
            x="6"
            y={20 + Math.min(120, volumeAdded * 2.4)}
            width="16"
            height={Math.max(4, 124 - Math.min(120, volumeAdded * 2.4))}
            fill="var(--chalk-teal)"
            opacity="0.35"
          />
          {[40, 70, 100, 130].map((y) => (
            <line
              key={y}
              x1="4"
              y1={y}
              x2="10"
              y2={y}
              stroke="var(--chalk-dim)"
              strokeWidth="1"
            />
          ))}
          <path
            d="M10 148 L18 148 L14 162 Z"
            fill="none"
            stroke="var(--chalk-white)"
            strokeWidth="1.4"
          />
          {dripping && !reduce && (
            <motion.circle
              cx="14"
              r="2.2"
              fill="var(--chalk-teal)"
              initial={{ cy: 168, opacity: 1 }}
              animate={{ cy: [168, 195], opacity: [1, 0] }}
              transition={{ duration: 0.45, repeat: Infinity }}
            />
          )}
        </svg>

        <motion.button
          type="button"
          disabled={disabled}
          className="absolute left-1/2 top-[55%] flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[var(--chalk-coral)] bg-transparent disabled:opacity-40"
          style={{ touchAction: 'none' }}
          aria-label="Burette tap — press and hold or drag down to drip"
          drag={!disabled ? 'y' : false}
          dragConstraints={{ top: 0, bottom: 36 }}
          dragElastic={0.05}
          onPointerDown={() => begin(0.35)}
          onPointerUp={end}
          onPointerCancel={end}
          onDrag={(_, info) => {
            const rate = Math.min(1, Math.max(0.2, info.offset.y / 36))
            rateRef.current = rate
            setOpen(rate)
            setDripping(true)
          }}
          onDragEnd={end}
          whileTap={{ scale: 0.95 }}
        >
          <span className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-coral)]">
            ▼
          </span>
        </motion.button>
      </div>

      <p className="mt-1 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-amber)]">
        {reading.toFixed(2)} cm³
      </p>
      <p className="max-w-[8rem] text-center font-[family-name:var(--font-ui)] text-[10px] text-[var(--chalk-dim)]">
        {dripping
          ? open > 0.7
            ? 'wide open — slow near end!'
            : 'dripping…'
          : 'hold / drag coral tap'}
      </p>
    </div>
  )
}
