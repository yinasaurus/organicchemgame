import type { PrecipitateState } from '../../shared/TestTube'

export type CationId = 'Cu2+' | 'Fe2+' | 'Fe3+' | 'Al3+' | 'Zn2+' | 'Ca2+' | 'NH4+'
export type BaseReagent = 'NaOH' | 'NH3'

export type DoseStage = 'none' | 'few' | 'excess'

export type CationProfile = {
  id: CationId
  name: string
  formula: string
  hint: string
  /** Expected answer choice id */
  answerId: CationId
  withNaOH: {
    few: PrecipitateState
    excess: PrecipitateState
  }
  withNH3: {
    few: PrecipitateState
    excess: PrecipitateState
  }
}

const none: PrecipitateState = {
  color: 'transparent',
  label: 'no ppt',
  texture: 'none',
}

export const CATION_PROFILES: CationProfile[] = [
  {
    id: 'Cu2+',
    name: 'Copper(II)',
    formula: 'Cu²⁺',
    hint: 'Blue ppt with NaOH; dissolves in excess NH₃ → deep blue solution.',
    answerId: 'Cu2+',
    withNaOH: {
      few: { color: '#3b82f6', label: 'blue ppt', texture: 'gelatinous' },
      excess: { color: '#3b82f6', label: 'blue ppt (insoluble)', texture: 'gelatinous' },
    },
    withNH3: {
      few: { color: '#3b82f6', label: 'blue ppt', texture: 'gelatinous' },
      excess: { color: '#1d4ed8', label: 'deep blue solution', texture: 'none', dissolved: true },
    },
  },
  {
    id: 'Fe2+',
    name: 'Iron(II)',
    formula: 'Fe²⁺',
    hint: 'Dirty green ppt with NaOH/NH₃; insoluble in excess. May brown on standing in air.',
    answerId: 'Fe2+',
    withNaOH: {
      few: { color: '#4d7c0f', label: 'green ppt', texture: 'gelatinous' },
      excess: { color: '#4d7c0f', label: 'green ppt (insoluble)', texture: 'gelatinous' },
    },
    withNH3: {
      few: { color: '#4d7c0f', label: 'green ppt', texture: 'gelatinous' },
      excess: { color: '#4d7c0f', label: 'green ppt (insoluble)', texture: 'gelatinous' },
    },
  },
  {
    id: 'Fe3+',
    name: 'Iron(III)',
    formula: 'Fe³⁺',
    hint: 'Reddish-brown ppt with NaOH/NH₃; insoluble in excess.',
    answerId: 'Fe3+',
    withNaOH: {
      few: { color: '#9a3412', label: 'reddish-brown ppt', texture: 'gelatinous' },
      excess: { color: '#9a3412', label: 'reddish-brown ppt (insoluble)', texture: 'gelatinous' },
    },
    withNH3: {
      few: { color: '#9a3412', label: 'reddish-brown ppt', texture: 'gelatinous' },
      excess: { color: '#9a3412', label: 'reddish-brown ppt (insoluble)', texture: 'gelatinous' },
    },
  },
  {
    id: 'Al3+',
    name: 'Aluminium',
    formula: 'Al³⁺',
    hint: 'White ppt with NaOH — dissolves in excess NaOH. White ppt with NH₃ — insoluble in excess NH₃.',
    answerId: 'Al3+',
    withNaOH: {
      few: { color: '#f8fafc', label: 'white ppt', texture: 'gelatinous' },
      excess: { color: '#e2e8f0', label: 'colourless solution', texture: 'none', dissolved: true },
    },
    withNH3: {
      few: { color: '#f8fafc', label: 'white ppt', texture: 'gelatinous' },
      excess: { color: '#f8fafc', label: 'white ppt (insoluble)', texture: 'gelatinous' },
    },
  },
  {
    id: 'Zn2+',
    name: 'Zinc',
    formula: 'Zn²⁺',
    hint: 'White ppt with NaOH and NH₃ — dissolves in excess of both.',
    answerId: 'Zn2+',
    withNaOH: {
      few: { color: '#f8fafc', label: 'white ppt', texture: 'gelatinous' },
      excess: { color: '#e2e8f0', label: 'colourless solution', texture: 'none', dissolved: true },
    },
    withNH3: {
      few: { color: '#f8fafc', label: 'white ppt', texture: 'gelatinous' },
      excess: { color: '#e2e8f0', label: 'colourless solution', texture: 'none', dissolved: true },
    },
  },
  {
    id: 'Ca2+',
    name: 'Calcium',
    formula: 'Ca²⁺',
    hint: 'White ppt with NaOH (insoluble). Little/no ppt with NH₃.',
    answerId: 'Ca2+',
    withNaOH: {
      few: { color: '#f1f5f9', label: 'white ppt', texture: 'fine' },
      excess: { color: '#f1f5f9', label: 'white ppt (insoluble)', texture: 'fine' },
    },
    withNH3: {
      few: none,
      excess: none,
    },
  },
  {
    id: 'NH4+',
    name: 'Ammonium',
    formula: 'NH₄⁺',
    hint: 'No ppt with NaOH. Warm gently → NH₃ gas (turns damp red litmus blue).',
    answerId: 'NH4+',
    withNaOH: {
      few: none,
      excess: none,
    },
    withNH3: {
      few: none,
      excess: none,
    },
  },
]

export const QA_NOTES = [
  'Record ppt colour AND whether it is soluble in excess.',
  'Example: “white ppt, soluble in excess NaOH” (Al³⁺ / Zn²⁺).',
  'Cu²⁺: blue ppt; excess NH₃ → deep blue solution.',
  'Al³⁺ dissolves in excess NaOH but not excess NH₃; Zn²⁺ dissolves in both.',
  'Fe²⁺ green ppt vs Fe³⁺ reddish-brown ppt — both insoluble in excess.',
  'NH₄⁺: no ppt; warm with NaOH → NH₃ gas (damp red litmus → blue).',
]

export function pickRandomCation(): CationProfile {
  const i = Math.floor(Math.random() * CATION_PROFILES.length)
  return CATION_PROFILES[i]!
}

export function precipitateFor(
  profile: CationProfile,
  reagent: BaseReagent,
  stage: DoseStage,
): PrecipitateState | null {
  if (stage === 'none') return null
  const branch = reagent === 'NaOH' ? profile.withNaOH : profile.withNH3
  return stage === 'few' ? branch.few : branch.excess
}
