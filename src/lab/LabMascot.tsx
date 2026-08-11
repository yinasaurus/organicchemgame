import { motion } from 'framer-motion'
import type { MascotMood } from './labStore'

type Props = {
  mood: MascotMood
  className?: string
  message?: string | null
}

/** Friendly beaker mascot — cheers / curious / thinking */
export function LabMascot({ mood, className = '', message }: Props) {
  const bounce = mood === 'cheer' ? { y: [0, -8, 0] } : mood === 'curious' ? { rotate: [-4, 4, -4] } : { y: [0, -3, 0] }

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <motion.div
        animate={bounce}
        transition={{ duration: mood === 'cheer' ? 0.5 : 2.4, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
      >
        <svg viewBox="0 0 120 140" className="h-28 w-24 drop-shadow-md" aria-hidden>
          {/* face body = beaker */}
          <path
            d="M35 28 H85 L92 110 Q60 128 28 110 Z"
            fill="#fffaf3"
            stroke="#1aa6a0"
            strokeWidth="3"
          />
          <path
            d="M40 70 Q60 78 80 70 L84 105 Q60 118 36 105 Z"
            fill={mood === 'cheer' ? '#ffc857' : mood === 'curious' ? '#ffb4a8' : '#c8f0ec'}
            opacity="0.9"
          />
          {/* rim */}
          <rect x="32" y="20" width="56" height="12" rx="4" fill="#1aa6a0" />
          {/* eyes */}
          <circle cx="48" cy="55" r="5" fill="#2a3344" />
          <circle cx="72" cy="55" r="5" fill="#2a3344" />
          <circle cx="49.5" cy="53.5" r="1.6" fill="white" />
          <circle cx="73.5" cy="53.5" r="1.6" fill="white" />
          {/* mouth */}
          {mood === 'cheer' && (
            <path d="M48 68 Q60 78 72 68" fill="none" stroke="#2a3344" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {mood === 'curious' && (
            <ellipse cx="60" cy="70" rx="6" ry="5" fill="none" stroke="#2a3344" strokeWidth="2.5" />
          )}
          {mood === 'idle' && (
            <path d="M50 70 Q60 74 70 70" fill="none" stroke="#2a3344" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {mood === 'think' && (
            <path d="M52 72 H68" fill="none" stroke="#2a3344" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {/* rosy cheeks when cheering */}
          {mood === 'cheer' && (
            <>
              <circle cx="40" cy="64" r="4" fill="#ff7a59" opacity="0.35" />
              <circle cx="80" cy="64" r="4" fill="#ff7a59" opacity="0.35" />
            </>
          )}
          {/* bubbles */}
          {(mood === 'cheer' || mood === 'think') && (
            <>
              <motion.circle
                cx="95"
                cy="40"
                r="4"
                fill="#1aa6a0"
                opacity="0.4"
                animate={{ cy: [40, 28], opacity: [0.5, 0] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              />
              <motion.circle
                cx="102"
                cy="50"
                r="3"
                fill="#1aa6a0"
                opacity="0.35"
                animate={{ cy: [50, 36], opacity: [0.4, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, delay: 0.3 }}
              />
            </>
          )}
        </svg>
      </motion.div>
      {message && (
        <div className="max-w-[11rem] rounded-2xl rounded-tl-md bg-white px-3 py-2 text-center text-xs font-medium leading-snug text-[var(--ink)] shadow-md">
          {message}
        </div>
      )}
    </div>
  )
}
