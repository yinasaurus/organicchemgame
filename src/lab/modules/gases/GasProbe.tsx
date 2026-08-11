import { motion } from 'framer-motion'
import type { TestMethodId } from './gasData'

type Props = {
  test: TestMethodId
  /** When true, probe flies in to the tube mouth */
  active: boolean
  /** Positive result flare (relight / pop) */
  outcome?: 'pop' | 'relight' | 'idle' | null
}

/** Wooden stick / strip / dropper that moves to the tube mouth */
export function GasProbe({ test, active, outcome = null }: Props) {
  const isSplint = test === 'lighted-splint' || test === 'glowing-splint'
  const lighted = test === 'lighted-splint'
  const glowing = test === 'glowing-splint'

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-10 flex items-start justify-center"
      aria-hidden
    >
      <motion.div
        className="absolute"
        initial={false}
        animate={
          active
            ? { x: 8, y: 18, rotate: -28, opacity: 1 }
            : { x: 110, y: -10, rotate: -8, opacity: 0 }
        }
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        style={{ originX: 0.85, originY: 0.9 }}
      >
        {isSplint ? (
          <svg width="120" height="36" viewBox="0 0 120 36" className="drop-shadow-md">
            {/* stick */}
            <rect x="18" y="14" width="90" height="7" rx="2" fill="#c4a574" stroke="#8b6914" strokeWidth="1" />
            <rect x="18" y="14" width="90" height="2.5" rx="1" fill="#e8d4a8" opacity="0.55" />
            {/* tip */}
            {lighted && (
              <g>
                <motion.ellipse
                  cx="14"
                  cy="17"
                  rx="10"
                  ry="12"
                  fill="#f97316"
                  animate={{ scale: outcome === 'pop' ? [1, 1.6, 0.2] : [1, 1.15, 1], opacity: [0.85, 1, 0.85] }}
                  transition={{ duration: outcome === 'pop' ? 0.35 : 0.7, repeat: outcome === 'pop' ? 0 : Infinity }}
                />
                <ellipse cx="14" cy="14" rx="5" ry="7" fill="#fde047" opacity="0.95" />
              </g>
            )}
            {glowing && (
              <g>
                <motion.circle
                  cx="16"
                  cy="17.5"
                  r="6"
                  fill="#ea580c"
                  animate={
                    outcome === 'relight'
                      ? { r: [6, 14, 11], opacity: [0.9, 1, 0.95] }
                      : { opacity: [0.55, 0.9, 0.55], r: [5, 6.5, 5] }
                  }
                  transition={{ duration: outcome === 'relight' ? 0.55 : 1.1, repeat: outcome === 'relight' ? 0 : Infinity }}
                />
                <circle cx="16" cy="17.5" r="2.5" fill="#fbbf24" />
                {outcome !== 'relight' && (
                  <motion.path
                    d="M16 8 Q14 4 17 1"
                    stroke="#94a3b8"
                    strokeWidth="1.2"
                    fill="none"
                    animate={{ opacity: [0.2, 0.6, 0.2], y: [0, -2, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                  />
                )}
              </g>
            )}
          </svg>
        ) : test === 'limewater' || test === 'acid-kmno4' ? (
          <svg width="70" height="90" viewBox="0 0 70 90" className="drop-shadow-md">
            <path d="M28 8 H42 V48 Q42 72 35 78 Q28 72 28 48 Z" fill="none" stroke="#e7e5e4" strokeWidth="2" />
            <rect x="26" y="4" width="18" height="8" rx="2" fill="none" stroke="#e7e5e4" strokeWidth="1.5" />
            <path
              d="M31 30 H39 V48 Q39 68 35 72 Q31 68 31 48 Z"
              fill={test === 'acid-kmno4' ? 'rgba(167,139,250,0.75)' : 'rgba(248,250,252,0.7)'}
            />
            <motion.circle
              cx="35"
              cy="82"
              r="4"
              fill={test === 'acid-kmno4' ? '#a78bfa' : '#e2e8f0'}
              animate={active ? { cy: [70, 88], opacity: [1, 0] } : { opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
            />
          </svg>
        ) : (
          <svg width="56" height="90" viewBox="0 0 56 90" className="drop-shadow-md">
            <motion.rect
              x="18"
              y="8"
              width="16"
              height="70"
              rx="2"
              fill={test === 'damp-red-litmus' ? '#f87171' : '#60a5fa'}
              animate={active ? { y: [0, 12, 8] } : {}}
              transition={{ duration: 0.8 }}
            />
            <rect x="18" y="8" width="16" height="12" fill="white" opacity="0.35" />
          </svg>
        )}
      </motion.div>
    </motion.div>
  )
}
