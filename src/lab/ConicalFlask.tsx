import { motion } from 'framer-motion'
import { flaskColor, type TitrationPhase } from './modules/titration/titrationStore'

type Props = {
  volumeAdded: number
  phase: TitrationPhase
  glow?: boolean
  label?: string
}

/** Conical flask with animated fill + indicator colour */
export function ConicalFlask({ volumeAdded, phase, glow, label = 'Conical flask' }: Props) {
  const fill = Math.min(85, 28 + volumeAdded * 1.1)
  const color = flaskColor(phase, volumeAdded)

  return (
    <div className="relative flex flex-col items-center">
      <motion.svg
        viewBox="0 0 160 200"
        className="h-48 w-40 sm:h-56 sm:w-48"
        animate={glow ? { filter: ['drop-shadow(0 0 0px #ffc857)', 'drop-shadow(0 0 16px #ffc857)', 'drop-shadow(0 0 4px #ffc857)'] } : {}}
        transition={{ duration: 0.8, repeat: glow ? 2 : 0 }}
        aria-label={label}
      >
        {/* neck */}
        <rect x="68" y="18" width="24" height="36" rx="3" fill="#f8fbff" stroke="#7a9aab" strokeWidth="2.5" />
        {/* body */}
        <path
          d="M60 54 L48 54 L28 160 Q80 188 132 160 L112 54 L100 54"
          fill="#f8fbff"
          fillOpacity="0.55"
          stroke="#7a9aab"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* liquid */}
        <defs>
          <clipPath id="flask-clip">
            <path d="M60 54 L48 54 L28 160 Q80 188 132 160 L112 54 L100 54" />
          </clipPath>
        </defs>
        <g clipPath="url(#flask-clip)">
          <motion.rect
            x="20"
            width="120"
            fill={color}
            initial={false}
            animate={{ y: 200 - fill * 1.7, height: fill * 1.7 }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          />
          {/* shimmer */}
          <motion.ellipse
            cx="70"
            rx="18"
            ry="4"
            fill="white"
            opacity="0.25"
            animate={{ cy: [200 - fill * 1.5, 200 - fill * 1.5 - 2, 200 - fill * 1.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </g>
        {/* graduation marks */}
        {[0, 1, 2, 3].map((i) => (
          <line
            key={i}
            x1="118"
            y1={90 + i * 22}
            x2="128"
            y2={90 + i * 22}
            stroke="#7a9aab"
            strokeWidth="1.5"
            opacity="0.6"
          />
        ))}
      </motion.svg>
      <p className="mt-1 text-xs font-semibold text-[var(--ink-muted)]">{label}</p>
      <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--teal-deep)]">
        ~{volumeAdded.toFixed(2)} cm³ added
      </p>
    </div>
  )
}
