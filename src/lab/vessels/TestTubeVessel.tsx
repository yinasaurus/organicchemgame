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

const TUBE_CLIP = 'M22 8 H48 V120 Q48 168 35 172 Q22 168 22 120 Z'

export function TestTubeVessel({ vesselId, className = '', highlight }: Props) {
  const vessel = useVesselStore((s) => s.vessels[vesselId])
  const reduce = useReducedMotion()
  const { isSwirling, swirlHandlers, toggleSwirl } = useVesselSwirl(vesselId)

  if (!vessel) return null

  const vol = totalVolumeMl(vessel.contents)
  const fillFraction = Math.min(0.88, Math.max(0.06, vol / vessel.capacityMl || 0.35))
  const speed = vessel.swirlSpeed
  const orbit = !reduce && isSwirling
  const ppt = vessel.precipitate
  const hasPpt = ppt && ppt.texture !== 'none' && !ppt.dissolved

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <motion.div
        className={`relative touch-none ${highlight ? 'rounded-2xl ring-2 ring-[var(--chalk-teal)]' : ''}`}
        style={{ touchAction: 'none' }}
        animate={orbit ? { rotate: [0, 3, -3, 0], x: [0, 2, -2, 0] } : { rotate: 0, x: 0 }}
        transition={
          orbit
            ? { duration: 0.85 / Math.max(0.35, speed), repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.2 }
        }
        {...swirlHandlers}
        role="img"
        aria-label={`${vessel.label}, ${isSwirling ? 'swirling' : 'still'}`}
      >
        <svg viewBox="0 0 70 180" className="h-52 w-[4.5rem] drop-shadow-md sm:h-60 sm:w-20">
          <path d={TUBE_CLIP} fill="none" stroke="var(--chalk-white)" strokeWidth="1.6" />
          <rect
            x="20"
            y="4"
            width="30"
            height="10"
            rx="3"
            fill="none"
            stroke="var(--chalk-white)"
            strokeWidth="1.3"
          />
          <LiquidWave
            clipPathD={TUBE_CLIP}
            color={vessel.color}
            fillFraction={fillFraction}
            viewHeight={180}
            x={24}
            width={22}
            bottomY={168}
            swirlSpeed={speed}
          />
          {hasPpt && (
            <motion.g initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
              <ellipse
                cx="35"
                cy="148"
                rx={ppt.texture === 'gelatinous' ? 14 : 12}
                ry={ppt.texture === 'fine' ? 6 : 10}
                fill={ppt.color}
                opacity="0.92"
              />
              {ppt.texture === 'cloudy' && (
                <ellipse cx="35" cy="120" rx="10" ry="18" fill={ppt.color} opacity="0.35" />
              )}
            </motion.g>
          )}
          {ppt?.dissolved && (
            <path d={TUBE_CLIP} fill={ppt.color} opacity="0.35" />
          )}
          {(vessel.gas?.bubbling || false) &&
            !reduce &&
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
          <p className="absolute -bottom-1 left-1/2 w-28 -translate-x-1/2 text-center text-[10px] font-bold text-[var(--chalk-white)]">
            {ppt.label}
          </p>
        )}
        {ppt?.dissolved && (
          <p className="absolute -bottom-1 left-1/2 w-28 -translate-x-1/2 text-center text-[10px] font-bold text-[var(--chalk-teal)]">
            ppt dissolves
          </p>
        )}
      </motion.div>

      <p className="mb-1 mt-2 text-xs font-semibold text-[var(--chalk-dim)]">{vessel.label}</p>
      <button
        type="button"
        className="chalk-btn-ghost text-xs"
        aria-pressed={isSwirling}
        onClick={toggleSwirl}
      >
        {isSwirling ? 'stop swirl' : 'swirl'}
      </button>
    </div>
  )
}
