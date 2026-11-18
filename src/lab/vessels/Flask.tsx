import { motion, useReducedMotion } from 'framer-motion'
import { LiquidWave } from './LiquidWave'
import { useVesselStore } from './vesselStore'
import { totalVolumeMl } from './vesselTypes'
import { useVesselSwirl } from './useVesselSwirl'

type Props = {
  vesselId: string
  className?: string
  highlight?: boolean
}

const FLASK_CLIP =
  'M60 54 L48 54 L28 160 Q80 188 132 160 L112 54 L100 54 L100 54 L60 54'

export function Flask({ vesselId, className = '', highlight }: Props) {
  const vessel = useVesselStore((s) => s.vessels[vesselId])
  const reduce = useReducedMotion()
  const { isSwirling, swirlHandlers, toggleSwirl } = useVesselSwirl(vesselId)

  if (!vessel) return null

  const vol = totalVolumeMl(vessel.contents)
  const fillFraction = Math.min(0.9, Math.max(0.08, vol / vessel.capacityMl))
  const speed = vessel.swirlSpeed
  const orbit = !reduce && isSwirling

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <motion.div
        className={`relative touch-none ${highlight ? 'rounded-2xl ring-2 ring-[var(--chalk-teal)]' : ''}`}
        style={{ touchAction: 'none' }}
        animate={orbit ? { rotate: [0, 2.5, -2.5, 0], x: [0, 3, -3, 0] } : { rotate: 0, x: 0 }}
        transition={
          orbit
            ? { duration: 0.9 / Math.max(0.35, speed), repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.25 }
        }
        {...swirlHandlers}
        role="img"
        aria-label={`${vessel.label}, ${vol.toFixed(2)} millilitres, ${vessel.isSwirling ? 'swirling' : 'still'}`}
      >
        <svg viewBox="0 0 160 200" className="h-48 w-40 sm:h-56 sm:w-48">
          <rect
            x="68"
            y="18"
            width="24"
            height="36"
            rx="3"
            fill="none"
            stroke="var(--chalk-white)"
            strokeWidth="1.6"
          />
          <path
            d={FLASK_CLIP}
            fill="none"
            stroke="var(--chalk-white)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <LiquidWave
            clipPathD={FLASK_CLIP}
            color={vessel.color}
            fillFraction={fillFraction}
            viewHeight={200}
            x={30}
            width={100}
            bottomY={172}
            swirlSpeed={speed}
          />
          {vessel.precipitate && vessel.precipitate.texture !== 'none' && !vessel.precipitate.dissolved && (
            <ellipse
              cx="80"
              cy="158"
              rx={vessel.precipitate.texture === 'gelatinous' ? 28 : 22}
              ry={vessel.precipitate.texture === 'fine' ? 8 : 14}
              fill={vessel.precipitate.color}
              opacity="0.85"
            />
          )}
          {vessel.gas?.bubbling &&
            !reduce &&
            [0, 1, 2].map((i) => (
              <motion.circle
                key={i}
                cx={60 + i * 14}
                r="3"
                fill="#ffffff88"
                animate={{ cy: [150, 70], opacity: [0.7, 0] }}
                transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
        </svg>
      </motion.div>

      <p className="mt-1 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
        {vessel.label}
      </p>
      <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--chalk-amber)]">
        {vol.toFixed(2)} mL · {vessel.temperatureC.toFixed(0)} °C
      </p>
      {vessel.precipitate?.label && (
        <p className="max-w-[10rem] text-center font-[family-name:var(--font-ui)] text-[10px] text-[var(--chalk-teal)]">
          {vessel.precipitate.dissolved ? 'ppt dissolves' : vessel.precipitate.label}
        </p>
      )}

      <button
        type="button"
        className="chalk-btn-ghost mt-2 text-xs"
        aria-pressed={isSwirling}
        onClick={toggleSwirl}
      >
        {isSwirling ? 'stop swirl' : 'swirl'}
      </button>
      <p className="mt-1 max-w-[11rem] text-center font-[family-name:var(--font-ui)] text-[10px] text-[var(--chalk-dim)]">
        drag in a circle to swirl · or use the button
      </p>
    </div>
  )
}
