import { useCallback } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { getCompound } from '../data/reactions'
import { useGameStore } from '../state/gameStore'
import { MoleculeSvg } from './MoleculeSvg'
import { ReactionAnimation } from './ReactionAnimation'

type Props = {
  compoundId: string
  label?: string
  highlight?: boolean
  droppable?: boolean
  showAnimation?: boolean
  selectedReagent?: string | null
  onActivate?: () => void
}

export function MoleculeCanvas({
  compoundId,
  label,
  highlight = false,
  droppable = false,
  showAnimation = false,
  selectedReagent = null,
  onActivate,
}: Props) {
  const formulaMode = useGameStore((s) => s.formulaMode)
  const shaking = useGameStore((s) => s.shaking)
  const hoveredReagent = useGameStore((s) => s.hoveredReagent)
  const activeAnimation = useGameStore((s) => s.activeAnimation)
  const animationReagent = useGameStore((s) => s.animationReagent)
  const animationsEnabled = useGameStore((s) => s.animationsEnabled)
  const animationToken = useGameStore((s) => s.animationToken)
  const completeAnimation = useGameStore((s) => s.completeAnimation)
  const compound = getCompound(compoundId)

  const onAnimComplete = useCallback(
    (token: number) => {
      completeAnimation(token)
    },
    [completeAnimation],
  )

  const { setNodeRef, isOver } = useDroppable({
    id: 'molecule-drop',
    disabled: !droppable || Boolean(activeAnimation),
  })

  const showHighlight = Boolean(hoveredReagent)

  return (
    <div
      ref={setNodeRef}
      role={droppable ? 'button' : undefined}
      tabIndex={droppable ? 0 : undefined}
      aria-label={
        droppable
          ? selectedReagent
            ? `Apply selected reagent to current molecule`
            : 'Current molecule — select a reagent then tap here, or drop a reagent'
          : undefined
      }
      onClick={() => {
        if (droppable && onActivate) onActivate()
      }}
      onKeyDown={(e) => {
        if (!droppable || !onActivate) return
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onActivate()
        }
      }}
      className={[
        'relative flex min-h-[200px] w-full max-w-md flex-col items-center justify-center overflow-hidden rounded-2xl border-2 px-4 py-6 transition-colors',
        droppable ? 'cursor-pointer' : '',
        isOver || (droppable && selectedReagent)
          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
          : highlight
            ? 'border-[var(--accent)]/40 bg-[var(--glass)]'
            : 'border-[var(--glass-edge)] bg-[var(--glass)]',
        shaking ? 'animate-[shake_0.45s_ease]' : '',
      ].join(' ')}
      style={{
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7), 0 8px 24px rgba(26,35,50,0.06)',
      }}
    >
      {label && (
        <span className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
          {label}
        </span>
      )}

      {formulaMode === 'skeletal' ? (
        <MoleculeSvg
          compoundId={compoundId}
          highlightSite={showHighlight ? compound.reactiveSite : null}
          className="h-28 w-full max-w-[220px]"
        />
      ) : formulaMode === 'displayed' ? (
        <p className="font-[family-name:var(--font-mono)] text-2xl font-medium tracking-wide text-[var(--ink)]">
          {compound.formula}
        </p>
      ) : (
        <p className="max-w-[240px] text-center font-[family-name:var(--font-mono)] text-sm leading-relaxed text-[var(--ink)]">
          {structuralFormula(compoundId)}
        </p>
      )}

      <p className="mt-3 text-lg font-semibold text-[var(--ink)]">{compound.name}</p>
      <p className="text-sm text-[var(--ink-muted)]">
        {compound.functionalGroup}
        {compound.alcoholClass ? ` · ${compound.alcoholClass}` : ''}
      </p>

      {droppable && !activeAnimation && (
        <p className="mt-3 text-xs text-[var(--ink-muted)]">
          {isOver
            ? 'Release to apply reagent'
            : selectedReagent
              ? 'Tap here to apply selected reagent'
              : 'Select a reagent below, then tap here'}
        </p>
      )}

      {showAnimation && activeAnimation && (
        <ReactionAnimation
          type={activeAnimation}
          reagentLabel={animationReagent ?? undefined}
          token={animationToken}
          onComplete={onAnimComplete}
          enabled={animationsEnabled}
        />
      )}
    </div>
  )
}

function structuralFormula(id: string): string {
  switch (id) {
    case 'ethane':
      return 'CH₃—CH₃'
    case 'ethene':
      return 'CH₂=CH₂'
    case 'propene':
      return 'CH₃—CH=CH₂'
    case 'ethanol':
      return 'CH₃—CH₂—OH'
    case 'propan-1-ol':
      return 'CH₃—CH₂—CH₂—OH'
    case 'propan-2-ol':
      return 'CH₃—CH(OH)—CH₃'
    case '2-methylpropan-2-ol':
      return '(CH₃)₃C—OH'
    case 'ethane-1,2-diol':
      return 'HO—CH₂—CH₂—OH'
    case 'bromoethane':
      return 'CH₃—CH₂—Br'
    case '1-bromopropane':
      return 'CH₃—CH₂—CH₂—Br'
    case '2-bromopropane':
      return 'CH₃—CHBr—CH₃'
    case '2-bromo-2-methylpropane':
      return '(CH₃)₃C—Br'
    case '1,2-dibromoethane':
      return 'Br—CH₂—CH₂—Br'
    case 'ethanal':
      return 'CH₃—CHO'
    case 'propanal':
      return 'CH₃—CH₂—CHO'
    case 'propanone':
      return 'CH₃—CO—CH₃'
    case 'ethanoic-acid':
      return 'CH₃—COOH'
    case 'propanoic-acid':
      return 'CH₃—CH₂—COOH'
    case 'ethanoyl-chloride':
      return 'CH₃—COCl'
    case 'ethyl-ethanoate':
      return 'CH₃—COO—CH₂CH₃'
    case 'ethanamide':
      return 'CH₃—CONH₂'
    case 'ethanenitrile':
      return 'CH₃—C≡N'
    case 'ethanamine':
      return 'CH₃—CH₂—NH₂'
    case 'benzene':
      return 'C₆H₆ (ring)'
    case 'methylbenzene':
      return 'C₆H₅—CH₃'
    case 'nitrobenzene':
      return 'C₆H₅—NO₂'
    case 'benzoic-acid':
      return 'C₆H₅—COOH'
    case 'glycine':
      return '⁺H₃N—CH₂—COO⁻ (zwitterion)'
    case 'glycine-cation':
      return '⁺H₃N—CH₂—COOH'
    case 'glycine-anion':
      return 'H₂N—CH₂—COO⁻'
    case 'glycine-ester':
      return '⁺H₃N—CH₂—COO—CH₂CH₃ (HSO₄⁻ salt)'
    case 'glycylglycine':
      return 'H₂N—CH₂—CONH—CH₂—COOH'
    default:
      return getCompound(id).formula
  }
}
