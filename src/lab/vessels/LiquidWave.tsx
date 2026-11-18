import { motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'

type Props = {
  /** Clip region path `d` matching vessel interior */
  clipPathD: string
  /** Liquid fill colour */
  color: string
  /** 0–1 fill fraction from bottom */
  fillFraction: number
  /** ViewBox height used to place liquid */
  viewHeight: number
  /** Horizontal bounds of liquid surface */
  x: number
  width: number
  /** Bottom y of vessel interior */
  bottomY: number
  swirlSpeed: number
  className?: string
}

/** Wave-top liquid clipped to vessel; amplitude from swirlSpeed */
export function LiquidWave({
  clipPathD,
  color,
  fillFraction,
  viewHeight,
  x,
  width,
  bottomY,
  swirlSpeed,
}: Props) {
  const reduce = useReducedMotion()
  const uid = useId().replace(/:/g, '')
  const clipId = `liq-clip-${uid}`
  const fill = Math.max(0.04, Math.min(0.92, fillFraction))
  const surfaceY = bottomY - fill * (bottomY - viewHeight * 0.12)
  const amp = reduce ? 0 : 2 + swirlSpeed * 6
  const mid = x + width / 2

  const waveD = (phase: number) => {
    const a = amp * (0.7 + 0.3 * Math.sin(phase))
    return [
      `M ${x} ${bottomY}`,
      `L ${x} ${surfaceY + a * 0.3}`,
      `Q ${mid - width * 0.2} ${surfaceY - a} ${mid} ${surfaceY + a * 0.2}`,
      `Q ${mid + width * 0.2} ${surfaceY + a} ${x + width} ${surfaceY - a * 0.25}`,
      `L ${x + width} ${bottomY}`,
      'Z',
    ].join(' ')
  }

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={clipPathD} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <motion.path
          fill={color}
          initial={false}
          animate={
            reduce || swirlSpeed <= 0
              ? { d: waveD(0), opacity: 0.92 }
              : {
                  d: [waveD(0), waveD(Math.PI), waveD(Math.PI * 2)],
                  opacity: [0.88, 0.95, 0.88],
                }
          }
          transition={
            reduce || swirlSpeed <= 0
              ? { duration: 0.45 }
              : { duration: 0.55 + (1 - swirlSpeed) * 0.6, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ transition: 'fill 0.6s ease' }}
        />
      </g>
    </g>
  )
}
