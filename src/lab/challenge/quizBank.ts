import type { ExamLevel, LabModuleId } from '../labStore'

export type QuizQuestion = {
  id: string
  moduleId: LabModuleId
  levels: ExamLevel[]
  prompt: string
  choices: string[]
  correctIndex: number
  tip: string
}

/** Short exam-style checks mixed across playable stations */
export const QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'gas-h2',
    moduleId: 'gases',
    levels: ['n', 'o', 'a'],
    prompt: 'Which test is used to identify hydrogen gas?',
    choices: [
      'Glowing splint relights',
      'Lighted splint gives a squeaky pop',
      'Limewater turns milky',
      'Damp red litmus turns blue',
    ],
    correctIndex: 1,
    tip: 'H₂ pops with a lighted splint. O₂ relights a glowing splint.',
  },
  {
    id: 'gas-o2',
    moduleId: 'gases',
    levels: ['n', 'o', 'a'],
    prompt: 'A glowing (not flaming) splint relights. Which gas is present?',
    choices: ['H₂', 'O₂', 'CO₂', 'NH₃'],
    correctIndex: 1,
    tip: 'Glowing = ember only. Oxygen supports burning and can relight it.',
  },
  {
    id: 'gas-co2',
    moduleId: 'gases',
    levels: ['n', 'o', 'a'],
    prompt: 'What happens when carbon dioxide is bubbled through limewater?',
    choices: [
      'Limewater stays clear',
      'Limewater turns milky / cloudy',
      'A squeaky pop is heard',
      'Purple KMnO₄ decolorizes',
    ],
    correctIndex: 1,
    tip: 'CO₂ + Ca(OH)₂ → cloudy CaCO₃.',
  },
  {
    id: 'gas-nh3',
    moduleId: 'gases',
    levels: ['o', 'a'],
    prompt: 'Damp red litmus turns blue. Which gas is most likely?',
    choices: ['Cl₂', 'CO₂', 'NH₃', 'SO₂'],
    correctIndex: 2,
    tip: 'Ammonia is alkaline — damp red litmus → blue.',
  },
  {
    id: 'gas-cl2',
    moduleId: 'gases',
    levels: ['o', 'a'],
    prompt: 'Chlorine gas typically does what to damp blue litmus?',
    choices: [
      'Turns it red only',
      'Turns it red, then bleaches white',
      'Turns it blue',
      'No change',
    ],
    correctIndex: 1,
    tip: 'Cl₂ is acidic then a bleach — red, then white.',
  },
  {
    id: 'qa-cu',
    moduleId: 'cations',
    levels: ['o', 'a'],
    prompt: 'Cu²⁺ with aqueous ammonia in excess gives:',
    choices: [
      'White ppt, insoluble in excess',
      'Blue ppt that dissolves to a deep blue solution',
      'Green ppt, insoluble in excess',
      'No precipitate',
    ],
    correctIndex: 1,
    tip: 'Cu²⁺: blue ppt; excess NH₃ → deep blue solution.',
  },
  {
    id: 'qa-fe3',
    moduleId: 'cations',
    levels: ['o', 'a'],
    prompt: 'A reddish-brown precipitate with NaOH that stays in excess suggests:',
    choices: ['Fe²⁺', 'Fe³⁺', 'Zn²⁺', 'Al³⁺'],
    correctIndex: 1,
    tip: 'Fe³⁺ → reddish-brown Fe(OH)₃, insoluble in excess.',
  },
  {
    id: 'qa-zn',
    moduleId: 'cations',
    levels: ['o', 'a'],
    prompt: 'White ppt soluble in excess NaOH and excess NH₃ is typical of:',
    choices: ['Al³⁺', 'Zn²⁺', 'Ca²⁺', 'Mg²⁺'],
    correctIndex: 1,
    tip: 'Zn²⁺ dissolves in both excess NaOH and excess NH₃; Al³⁺ only in excess NaOH.',
  },
  {
    id: 'qa-nh4',
    moduleId: 'cations',
    levels: ['o', 'a'],
    prompt: 'Warming an unknown with NaOH produces a gas that turns damp red litmus blue. The cation is:',
    choices: ['Cu²⁺', 'NH₄⁺', 'Fe²⁺', 'Ca²⁺'],
    correctIndex: 1,
    tip: 'NH₄⁺ + OH⁻ → NH₃ gas (alkaline).',
  },
  {
    id: 'app-burette',
    moduleId: 'apparatus',
    levels: ['n', 'o', 'a'],
    prompt: 'When reading a burette, you should read:',
    choices: [
      'The top of the meniscus',
      'The bottom of the meniscus at eye level',
      'Any mark nearest the liquid',
      'Only whole-number cm³ values',
    ],
    correctIndex: 1,
    tip: 'Eye level + bottom of meniscus; usually to 0.05 or 0.10 cm³.',
  },
  {
    id: 'app-meniscus',
    moduleId: 'apparatus',
    levels: ['n', 'o', 'a'],
    prompt: 'For a colourless liquid in a measuring cylinder, the meniscus is read at:',
    choices: [
      'The highest point of the curve',
      'The lowest point of the curve',
      'The average of top and bottom',
      'The cylinder spout',
    ],
    correctIndex: 1,
    tip: 'Colourless aqueous solutions: read the bottom of the meniscus.',
  },
  {
    id: 'tit-indicator',
    moduleId: 'titration',
    levels: ['o', 'a'],
    prompt: 'In a strong acid–strong base titration with phenolphthalein, the end point is when the solution is:',
    choices: [
      'Deep purple',
      'Permanently dark pink',
      'Faint pink that lasts a few seconds',
      'Completely colourless forever',
    ],
    correctIndex: 2,
    tip: 'Stop at the first lasting faint pink — deep pink means you overshot.',
  },
  {
    id: 'tit-overshoot',
    moduleId: 'titration',
    levels: ['o', 'a'],
    prompt: 'If you overshoot the end point, your titre volume is usually:',
    choices: ['Too low', 'Too high', 'Unchanged', 'Exactly zero'],
    correctIndex: 1,
    tip: 'Extra alkali was added past neutralisation → higher titre.',
  },
  {
    id: 'tit-conc',
    moduleId: 'titration',
    levels: ['o', 'a'],
    prompt: 'Concentration (mol/dm³) from titration uses:',
    choices: [
      'mass ÷ volume only',
      'moles = concentration × volume (in dm³)',
      'temperature × volume',
      'density × titre',
    ],
    correctIndex: 1,
    tip: 'n = c × V — convert cm³ to dm³ (÷ 1000) first.',
  },
  {
    id: 'plan-excess',
    moduleId: 'planning',
    levels: ['o', 'a'],
    prompt: 'When preparing a salt from an insoluble base + acid, why use excess base?',
    choices: [
      'To make the solution more acidic',
      'To ensure all the acid is used up',
      'To skip filtration',
      'To avoid crystals forming',
    ],
    correctIndex: 1,
    tip: 'Excess base uses up the acid; unreacted solid is then filtered off.',
  },
  {
    id: 'plan-dry',
    moduleId: 'planning',
    levels: ['o', 'a'],
    prompt: 'A common last step to obtain dry crystals is to:',
    choices: [
      'Boil them in acid again',
      'Wash with cold distilled water and dry between filter papers',
      'Leave them wet in the filtrate',
      'Add more indicator',
    ],
    correctIndex: 1,
    tip: 'Wash (cold water) then dry — exam methods almost always include this.',
  },
  {
    id: 'gas-so2',
    moduleId: 'gases',
    levels: ['o', 'a'],
    prompt: 'Acidified KMnO₄ is decolorized by which gas?',
    choices: ['O₂', 'N₂', 'SO₂', 'H₂'],
    correctIndex: 2,
    tip: 'SO₂ is a reducing gas — purple MnO₄⁻ → colourless Mn²⁺.',
  },
  {
    id: 'app-thermo',
    moduleId: 'apparatus',
    levels: ['n', 'o', 'a'],
    prompt: 'A typical lab thermometer for water baths is usually read to the nearest:',
    choices: ['10 °C', '1 °C or 0.5 °C', '0.001 °C', 'Only whole tens'],
    correctIndex: 1,
    tip: 'School thermometers are commonly ±0.5 °C or 1 °C — check the scale.',
  },
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

export function buildRandomQuiz(level: ExamLevel, count = 5): QuizQuestion[] {
  const pool = QUIZ_BANK.filter((q) => q.levels.includes(level))
  const source = pool.length >= count ? pool : QUIZ_BANK
  return shuffle(source).slice(0, Math.min(count, source.length))
}

export function playableForLevel(level: ExamLevel): LabModuleId[] {
  // imported lazily in store to avoid circular deps — duplicate filter here via bank modules
  const ids = new Set(QUIZ_BANK.filter((q) => q.levels.includes(level)).map((q) => q.moduleId))
  return [...ids]
}
