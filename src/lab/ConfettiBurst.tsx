import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

/** Lightweight confetti burst for correct answers */
export function ConfettiBurst({ show }: { show: boolean }) {
  const [pieces, setPieces] = useState<Array<{ id: number; left: string; delay: string; color: string }>>([])

  useEffect(() => {
    if (!show) {
      setPieces([])
      return
    }
    const colors = ['#ff7a59', '#ffc857', '#1aa6a0', '#90e0ef', '#f8bbd0']
    setPieces(
      Array.from({ length: 28 }).map((_, i) => ({
        id: i,
        left: `${4 + Math.random() * 92}%`,
        delay: `${Math.random() * 0.4}s`,
        color: colors[i % colors.length],
      })),
    )
    const t = window.setTimeout(() => setPieces([]), 1800)
    return () => window.clearTimeout(t)
  }, [show])

  if (pieces.length === 0) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-0 h-2.5 w-2.5 rounded-sm"
          style={{
            left: p.left,
            background: p.color,
            animation: `confetti-fall 1.5s ease-in forwards`,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  )
}
