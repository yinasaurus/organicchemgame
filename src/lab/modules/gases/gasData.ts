export type GasId = 'H2' | 'O2' | 'CO2' | 'NH3' | 'Cl2' | 'SO2'

export type TestMethodId =
  | 'lighted-splint'
  | 'glowing-splint'
  | 'limewater'
  | 'damp-red-litmus'
  | 'damp-blue-litmus'
  | 'acid-kmno4'

export type GasProfile = {
  id: GasId
  name: string
  formula: string
  correctTest: TestMethodId
  result: string
  animation: 'pop' | 'relight' | 'cloudy' | 'blue' | 'bleach' | 'decolor'
}

export const GASES: GasProfile[] = [
  {
    id: 'H2',
    name: 'Hydrogen',
    formula: 'H₂',
    correctTest: 'lighted-splint',
    result: 'Lighted splint → “pop” sound.',
    animation: 'pop',
  },
  {
    id: 'O2',
    name: 'Oxygen',
    formula: 'O₂',
    correctTest: 'glowing-splint',
    result: 'Glowing splint relights.',
    animation: 'relight',
  },
  {
    id: 'CO2',
    name: 'Carbon dioxide',
    formula: 'CO₂',
    correctTest: 'limewater',
    result: 'Limewater turns milky / cloudy.',
    animation: 'cloudy',
  },
  {
    id: 'NH3',
    name: 'Ammonia',
    formula: 'NH₃',
    correctTest: 'damp-red-litmus',
    result: 'Damp red litmus turns blue.',
    animation: 'blue',
  },
  {
    id: 'Cl2',
    name: 'Chlorine',
    formula: 'Cl₂',
    correctTest: 'damp-blue-litmus',
    result: 'Damp blue litmus turns red then bleaches white.',
    animation: 'bleach',
  },
  {
    id: 'SO2',
    name: 'Sulfur dioxide',
    formula: 'SO₂',
    correctTest: 'acid-kmno4',
    result: 'Acidified KMnO₄ decolorizes (purple → colourless).',
    animation: 'decolor',
  },
]

export const TEST_METHODS: Array<{ id: TestMethodId; label: string; emoji: string }> = [
  { id: 'lighted-splint', label: 'Lighted splint', emoji: '🔥' },
  { id: 'glowing-splint', label: 'Glowing splint', emoji: '✨' },
  { id: 'limewater', label: 'Limewater', emoji: '🥛' },
  { id: 'damp-red-litmus', label: 'Damp red litmus', emoji: '📄' },
  { id: 'damp-blue-litmus', label: 'Damp blue litmus', emoji: '📘' },
  { id: 'acid-kmno4', label: 'Acidified KMnO₄', emoji: '🟣' },
]

export const GAS_NOTES = [
  'H₂ — lighted splint pops; O₂ — glowing splint relights.',
  'CO₂ — limewater milky (CaCO₃).',
  'NH₃ — alkaline gas; damp red litmus → blue.',
  'Cl₂ — bleaches damp litmus (after turning red if blue).',
  'SO₂ — reducing; decolorizes acidified KMnO₄ / turns dichromate green.',
]

export function pickRandomGas(): GasProfile {
  return GASES[Math.floor(Math.random() * GASES.length)]!
}
