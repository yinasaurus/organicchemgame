import { motion } from 'framer-motion'

export type PrecipitateState = {
  color: string
  label: string
  /** gelatinous / cloudy / none */
  texture: 'none' | 'fine' | 'gelatinous' | 'cloudy'
  dissolved?: boolean
}

type Props = {
  liquidColor?: string
  precipitate?: PrecipitateState | null
  bubbling?: boolean
  label?: string
  highlight?: boolean
}

export function TestTube({
  liquidColor = 'rgba(200, 230, 245, 0.55)',
  precipitate,
  bubbling,
  label = 'Unknown',
  highlight,
}: Props) {
  const hasPpt = precipitate && precipitate.texture !== 'none' && !precipitate.dissolved

  return (
    <div className="flex flex-col items-center">
      <p className="mb-1 text-xs font-semibold text-[var(--ink-muted)]">{label}</p>
      <div
        className={`relative ${highlight ? 'rounded-2xl ring-4 ring-[var(--teal)]/40 ring-offset-2' : ''}`}
      >
        <svg viewBox="0 0 70 180" className="h-52 w-[4.5rem] drop-shadow-md sm:h-60 sm:w-20" aria-hidden>
          <path
            d="M22 8 H48 V120 Q48 168 35 172 Q22 168 22 120 Z"
            fill="none"
            stroke="var(--chalk-white)"
            strokeWidth="1.6"
          />
          <rect x="20" y="4" width="30" height="10" rx="3" fill="none" stroke="var(--chalk-white)" strokeWidth="1.3" />
          {/* liquid */}
          <motion.path
            d="M25 55 H45 V120 Q45 160 35 164 Q25 160 25 120 Z"
            fill={liquidColor}
            animate={{ opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
          {hasPpt && (
            <motion.g
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 18 }}
            >
              <ellipse
                cx="35"
                cy="148"
                rx={precipitate.texture === 'gelatinous' ? 14 : 12}
                ry={precipitate.texture === 'fine' ? 6 : 10}
                fill={precipitate.color}
                opacity="0.92"
              />
              {precipitate.texture === 'cloudy' && (
                <ellipse cx="35" cy="120" rx="10" ry="18" fill={precipitate.color} opacity="0.35" />
              )}
            </motion.g>
          )}
          {precipitate?.dissolved && (
            <motion.path
              d="M25 55 H45 V120 Q45 160 35 164 Q25 160 25 120 Z"
              fill={precipitate.color}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
            />
          )}
          {bubbling &&
            [0, 1, 2].map((i) => (
              <motion.circle
                key={i}
                cx={28 + i * 6}
                r="2.5"
                fill="#ffffffaa"
                animate={{ cy: [140, 70], opacity: [0.8, 0] }}
                transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.25 }}
              />
            ))}
        </svg>
        {hasPpt && (
          <p className="absolute -bottom-1 left-1/2 w-28 -translate-x-1/2 text-center text-[10px] font-bold text-[var(--ink)]">
            {precipitate.label}
          </p>
        )}
        {precipitate?.dissolved && (
          <p className="absolute -bottom-1 left-1/2 w-28 -translate-x-1/2 text-center text-[10px] font-bold text-[var(--teal-deep)]">
            ppt dissolves
          </p>
        )}
      </div>
    </div>
  )
}
