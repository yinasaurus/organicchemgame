import { useEffect, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { AnimationType } from '../data/types'

const DURATION_MS = 1200

type Props = {
  type: AnimationType | null
  reagentLabel?: string
  token: number
  onComplete: (token: number) => void
  enabled?: boolean
}

export function ReactionAnimation({
  type,
  reagentLabel,
  token,
  onComplete,
  enabled = true,
}: Props) {
  const prefersReduced = useReducedMotion()
  const skip = !enabled || prefersReduced || !type || type === 'none'

  useEffect(() => {
    if (!type) return
    // Always complete — even for 'none' — so gameplay never softlocks
    const ms = type === 'none' || skip ? 180 : DURATION_MS
    const id = window.setTimeout(() => onComplete(token), ms)
    return () => window.clearTimeout(id)
  }, [type, skip, onComplete, token])

  if (!type || type === 'none') return null

  if (skip) {
    return (
      <div className="absolute inset-x-3 bottom-3 z-20 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3 py-2 text-center text-xs font-medium text-[var(--accent)]">
        {labelFor(type, reagentLabel)}
      </div>
    )
  }

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-2xl bg-[var(--glass)]/85 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
    >
      {type === 'reflux' && <RefluxAnim />}
      {type === 'oxidationColorChange' && (
        <OxidationAnim reagentLabel={reagentLabel ?? ''} />
      )}
      {type === 'reduction' && <ReductionAnim />}
      {type === 'uvHalogenation' && <UvAnim />}
      {type === 'pipetteAdd' && <PipetteAnim />}
      {type === 'esterify' && <EsterifyAnim />}
      {type === 'titrate' && <TitrateAnim />}
      <p className="absolute bottom-3 text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
        {labelFor(type, reagentLabel)}
      </p>
    </motion.div>
  )
}

function labelFor(type: AnimationType, reagent?: string) {
  if (type === 'oxidationColorChange') {
    if (reagent?.includes('KMnO₄') || reagent?.includes('KMnO4')) {
      return 'Oxidation · purple → colorless'
    }
    return 'Oxidation · orange → green'
  }
  const map: Record<AnimationType, string> = {
    reflux: 'Heating under reflux',
    oxidationColorChange: 'Oxidation',
    reduction: 'Reduction',
    uvHalogenation: 'UV halogenation',
    pipetteAdd: 'Addition',
    esterify: 'Esterification / condensation',
    titrate: 'Acid–base',
    none: '',
  }
  return map[type]
}

function Flask({ children }: { children?: ReactNode }) {
  return (
    <svg viewBox="0 0 120 140" className="h-36 w-32" aria-hidden>
      <rect x="52" y="8" width="16" height="28" rx="2" fill="#c5d0db" stroke="#1a2332" strokeWidth="1.5" />
      <line x1="54" y1="14" x2="66" y2="14" stroke="#5a6a7a" strokeWidth="1" />
      <line x1="54" y1="20" x2="66" y2="20" stroke="#5a6a7a" strokeWidth="1" />
      <line x1="54" y1="26" x2="66" y2="26" stroke="#5a6a7a" strokeWidth="1" />
      <rect x="54" y="36" width="12" height="14" fill="#e8eef2" stroke="#1a2332" strokeWidth="1.5" />
      <path
        d="M40 55 L48 50 L72 50 L80 55 L88 100 Q60 125 32 100 Z"
        fill="#f7fafc"
        stroke="#1a2332"
        strokeWidth="2"
      />
      {children}
    </svg>
  )
}

function RefluxAnim() {
  return (
    <Flask>
      <motion.ellipse
        cx="60"
        cy="118"
        rx="22"
        ry="4"
        fill="#c45c26"
        animate={{ opacity: [0.2, 0.55, 0.2], scaleX: [0.9, 1.1, 0.9] }}
        transition={{ duration: 0.6, repeat: 2 }}
      />
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          r="3"
          fill="#0d7a6f"
          initial={{ cx: 55 + i * 5, cy: 95, opacity: 0 }}
          animate={{ cy: [95, 40, 55], opacity: [0, 0.6, 0] }}
          transition={{ duration: 1.1, delay: i * 0.15, ease: 'easeInOut' }}
        />
      ))}
      <motion.circle
        r="2.5"
        fill="#3b82c4"
        initial={{ cx: 60, cy: 20, opacity: 0 }}
        animate={{ cy: [20, 48], opacity: [0, 0.8, 0] }}
        transition={{ duration: 0.7, delay: 0.5 }}
      />
    </Flask>
  )
}

function OxidationAnim({ reagentLabel }: { reagentLabel: string }) {
  const kmno4 = reagentLabel.includes('KMnO₄') || reagentLabel.includes('KMnO4')
  const from = kmno4 ? '#7c3aed' : '#ea580c'
  const to = kmno4 ? '#e8eef2' : '#16a34a'

  return (
    <div className="flex items-end gap-3">
      <motion.svg
        viewBox="0 0 40 100"
        className="h-28 w-10"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        <rect x="16" y="0" width="8" height="40" rx="2" fill="#c5d0db" stroke="#1a2332" />
        <path d="M16 40 L24 40 L22 70 L18 70 Z" fill={from} stroke="#1a2332" />
        <motion.circle
          cx="20"
          cy="78"
          r="3"
          fill={from}
          animate={{ cy: [78, 95], opacity: [1, 0] }}
          transition={{ duration: 0.4, delay: 0.3, repeat: 1 }}
        />
      </motion.svg>
      <svg viewBox="0 0 100 120" className="h-32 w-28" aria-hidden>
        <path
          d="M35 20 L40 20 L40 45 L55 90 Q50 105 45 90 L30 45 L30 20 Z"
          fill="#f7fafc"
          stroke="#1a2332"
          strokeWidth="2"
        />
        <motion.path
          d="M38 70 L50 95 L42 95 L32 70 Z"
          initial={{ fill: from }}
          animate={{ fill: to }}
          transition={{ duration: 1, delay: 0.25 }}
        />
      </svg>
    </div>
  )
}

function ReductionAnim() {
  return (
    <Flask>
      <motion.path
        d="M40 90 Q60 105 80 90 L78 100 Q60 118 42 100 Z"
        fill="#059669"
        opacity={0.35}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.circle
          key={i}
          r="2.5"
          fill="#0d7a6f"
          initial={{ cx: 45 + i * 7, cy: 95, opacity: 0 }}
          animate={{ cy: [95, 70], opacity: [0, 0.7, 0] }}
          transition={{ duration: 0.7, delay: i * 0.1, repeat: 1 }}
        />
      ))}
    </Flask>
  )
}

function UvAnim() {
  return (
    <div className="relative">
      <Flask>
        <motion.line
          x1="48"
          y1="80"
          x2="72"
          y2="95"
          stroke="#c45c26"
          strokeWidth="2.5"
          animate={{ opacity: [1, 0.2, 1, 0.2, 1] }}
          transition={{ duration: 0.9 }}
        />
        {[0, 1, 2].map((i) => (
          <motion.circle
            key={i}
            cx={58 + i * 3}
            cy={85}
            r="2"
            fill="#f59e0b"
            animate={{
              cx: [58, 58 + (i - 1) * 18],
              cy: [85, 85 - 12 + i * 4],
              opacity: [1, 0],
            }}
            transition={{ duration: 0.6, delay: 0.2 }}
          />
        ))}
      </Flask>
      <motion.div
        className="absolute -right-2 top-2 rounded-md bg-[#f59e0b] px-2 py-1 text-[10px] font-bold text-white"
        animate={{ opacity: [1, 0.3, 1, 0.3, 1] }}
        transition={{ duration: 0.8 }}
      >
        UV
      </motion.div>
    </div>
  )
}

function PipetteAnim() {
  return (
    <div className="flex items-end gap-2">
      <motion.svg
        viewBox="0 0 36 90"
        className="h-24 w-9"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 0.8 }}
      >
        <rect x="14" y="0" width="8" height="36" fill="#c5d0db" stroke="#1a2332" />
        <path d="M14 36 L22 36 L20 65 L16 65 Z" fill="#b45309" stroke="#1a2332" />
      </motion.svg>
      <svg viewBox="0 0 100 100" className="h-28 w-28">
        <ellipse cx="50" cy="70" rx="28" ry="12" fill="#e8eef2" stroke="#1a2332" strokeWidth="2" />
        <motion.circle
          cx="50"
          cy="40"
          r="4"
          fill="#b45309"
          animate={{ cy: [40, 68], opacity: [1, 0] }}
          transition={{ duration: 0.45, delay: 0.2 }}
        />
        <motion.ellipse
          cx="50"
          cy="70"
          rx="8"
          ry="3"
          fill="none"
          stroke="#0d7a6f"
          strokeWidth="1.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.8, 0], rx: [4, 20] }}
          transition={{ duration: 0.6, delay: 0.55 }}
        />
      </svg>
    </div>
  )
}

function EsterifyAnim() {
  return (
    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
      <motion.div
        className="rounded-lg border border-[var(--glass-edge)] bg-white px-3 py-2"
        animate={{ x: [0, 12] }}
        transition={{ duration: 0.5 }}
      >
        RCOOH
      </motion.div>
      <motion.span animate={{ opacity: [0, 1] }} transition={{ delay: 0.35 }}>
        +
      </motion.span>
      <motion.div
        className="rounded-lg border border-[var(--glass-edge)] bg-white px-3 py-2"
        animate={{ x: [0, -12] }}
        transition={{ duration: 0.5 }}
      >
        R′OH
      </motion.div>
      <motion.span animate={{ opacity: [0, 1] }} transition={{ delay: 0.55 }}>
        →
      </motion.span>
      <Flask>
        <motion.g animate={{ rotate: [0, 12, -12, 0] }} transition={{ duration: 1, delay: 0.4 }}>
          <path d="M48 85 Q60 78 72 85" fill="none" stroke="#0d7a6f" strokeWidth="1.5" opacity={0.6} />
          <path d="M50 92 Q60 98 70 92" fill="none" stroke="#0d7a6f" strokeWidth="1.5" opacity={0.4} />
        </motion.g>
      </Flask>
    </div>
  )
}

function TitrateAnim() {
  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 60 70" className="h-16 w-14">
        <rect x="26" y="0" width="8" height="50" fill="#e8eef2" stroke="#1a2332" strokeWidth="1.5" />
        <path d="M26 50 L34 50 L32 65 L28 65 Z" fill="#3b82c4" stroke="#1a2332" />
        <motion.circle
          cx="30"
          cy="66"
          r="2.5"
          fill="#3b82c4"
          animate={{ cy: [66, 95], opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: 1 }}
        />
      </svg>
      <svg viewBox="0 0 100 60" className="h-16 w-24 -mt-1">
        <ellipse cx="50" cy="35" rx="30" ry="16" fill="#f7fafc" stroke="#1a2332" strokeWidth="2" />
        <motion.ellipse
          cx="50"
          cy="35"
          rx="22"
          ry="10"
          initial={{ fill: '#fbbf24' }}
          animate={{ fill: ['#fbbf24', '#fbbf24', '#ec4899'] }}
          transition={{ duration: 1, times: [0, 0.7, 1] }}
        />
      </svg>
    </div>
  )
}
