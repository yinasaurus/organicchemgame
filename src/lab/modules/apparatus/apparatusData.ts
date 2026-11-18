export type ApparatusId =
  | 'burette'
  | 'measuring-cylinder'
  | 'thermometer'
  | 'conical-flask'
  | 'pipette'
  | 'beaker'

export type ScaleKind = 'burette' | 'cylinder' | 'thermometer'

export type IdentifyQuestion = {
  kind: 'identify'
  id: string
  apparatusId: ApparatusId
  prompt: string
  hint: string
  choices: Array<{ id: ApparatusId; label: string }>
}

export type ScaleQuestion = {
  kind: 'scale'
  id: string
  scale: ScaleKind
  /** True reading students should enter (2 d.p. for volume, 1 d.p. for temp) */
  answer: number
  /** Meniscus / mercury position as fraction 0–1 along the scale (0 = top for burette) */
  markerFraction: number
  prompt: string
  hint: string
  unit: string
  decimals: number
  /** Scale range shown */
  min: number
  max: number
}

export type ApparatusQuestion = IdentifyQuestion | ScaleQuestion

export const APPARATUS_BANK: ApparatusQuestion[] = [
  {
    kind: 'identify',
    id: 'id-burette',
    apparatusId: 'burette',
    prompt: 'What is this piece of apparatus?',
    hint: 'Long glass tube with a tap at the bottom — used in titrations.',
    choices: [
      { id: 'burette', label: 'Burette' },
      { id: 'measuring-cylinder', label: 'Measuring cylinder' },
      { id: 'pipette', label: 'Pipette' },
      { id: 'thermometer', label: 'Thermometer' },
    ],
  },
  {
    kind: 'identify',
    id: 'id-cylinder',
    apparatusId: 'measuring-cylinder',
    prompt: 'Name this apparatus.',
    hint: 'Tall cylinder for measuring approximate volumes — not as precise as a burette.',
    choices: [
      { id: 'beaker', label: 'Beaker' },
      { id: 'measuring-cylinder', label: 'Measuring cylinder' },
      { id: 'conical-flask', label: 'Conical flask' },
      { id: 'burette', label: 'Burette' },
    ],
  },
  {
    kind: 'identify',
    id: 'id-thermo',
    apparatusId: 'thermometer',
    prompt: 'Which apparatus is shown?',
    hint: 'Used to measure temperature of a liquid.',
    choices: [
      { id: 'pipette', label: 'Pipette' },
      { id: 'thermometer', label: 'Thermometer' },
      { id: 'burette', label: 'Burette' },
      { id: 'beaker', label: 'Beaker' },
    ],
  },
  {
    kind: 'scale',
    id: 'sc-burette-1',
    scale: 'burette',
    answer: 23.4,
    markerFraction: (23.4 - 20) / 10, // show window 20–30
    prompt: 'Read the burette at the bottom of the meniscus (to 2 decimal places).',
    hint: 'Read the bottom of the meniscus at eye level. Record to 2 d.p. (e.g. 23.40 cm³). Burette readings increase downwards.',
    unit: 'cm³',
    decimals: 2,
    min: 20,
    max: 30,
  },
  {
    kind: 'scale',
    id: 'sc-cyl-1',
    scale: 'cylinder',
    answer: 36,
    markerFraction: 36 / 50,
    prompt: 'What volume is shown in the measuring cylinder? (nearest cm³)',
    hint: 'Read the bottom of the meniscus. Measuring cylinders are usually to the nearest 1 cm³.',
    unit: 'cm³',
    decimals: 0,
    min: 0,
    max: 50,
  },
  {
    kind: 'scale',
    id: 'sc-thermo-1',
    scale: 'thermometer',
    answer: 27.5,
    markerFraction: (27.5 - 20) / 20,
    prompt: 'Read the thermometer. Give your answer to 1 decimal place.',
    hint: 'Align your eye with the top of the liquid thread.',
    unit: '°C',
    decimals: 1,
    min: 20,
    max: 40,
  },
]

/** Cleaner prompts for N-Level UI (override wordy ones) */
export function promptFor(q: ApparatusQuestion, level: 'n' | 'o' | 'a'): string {
  if (q.kind === 'identify') {
    if (level === 'n') return 'What is the name of this apparatus?'
    return q.prompt
  }
  if (q.scale === 'burette') {
    if (level === 'n') return 'Look at the meniscus. What reading does the burette show?'
    if (level === 'a') return 'Record the burette reading to the appropriate precision.'
    return 'Read the burette at the bottom of the meniscus (to 2 d.p.).'
  }
  if (q.scale === 'cylinder') {
    return level === 'n'
      ? 'What volume is in the measuring cylinder?'
      : 'Read the measuring cylinder volume.'
  }
  return level === 'n' ? 'What temperature is shown?' : 'Record the thermometer reading.'
}

export const APPARATUS_NOTES = [
  'Always read the bottom of the meniscus for water-based liquids (eye level).',
  'Burette: scale increases downwards; record typically to 2 d.p. (e.g. 23.40 cm³) at O/A.',
  'Measuring cylinder: approximate volumes — often nearest 1 cm³.',
  'Thermometer: read at the top of the liquid thread.',
]
