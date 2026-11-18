import type { SyllabusLevel } from './types'

/**
 * Explicit non-A overrides. Everything else defaults to 'A'.
 * Proposed O/both set from syllabus scope — adjust as needed.
 */
export const COMPOUND_LEVELS: Record<string, SyllabusLevel> = {
  ethane: 'O',
  ethene: 'O',
  ethanol: 'O',
  'ethanoic-acid': 'O',
  'ethyl-ethanoate': 'O',
  bromoethane: 'O',
}

export const REACTION_LEVELS: Record<string, SyllabusLevel> = {
  'ethane-bromoethane': 'O',
  'ethene-bromoethane': 'O',
  'ethene-dibromo': 'O',
  'ethene-ethanol': 'O',
  'bromoethane-ethanol': 'O',
  'ethanol-ethanoic': 'O',
  'ethanoic-ester': 'O',
  'ester-acid': 'O',
}

export const PUZZLE_LEVELS: Record<string, SyllabusLevel> = {
  'ethane-bromoethane': 'O',
  'ethene-dibromo': 'O',
  'ethene-ethanol': 'O',
  'bromoethane-ethanol': 'O',
  'ethanol-to-acid': 'O',
  'acid-ester': 'O',
  'reverse-ester-hydrolysis': 'O',
}

/** Lab module id → syllabus level */
export const LAB_MODULE_LEVELS: Record<string, SyllabusLevel> = {
  apparatus: 'O',
  'gases-basic': 'O',
  'separation-basic': 'O',
  safety: 'O',
  titration: 'both',
  cations: 'both',
  anions: 'both',
  gases: 'both',
  planning: 'A',
  kinetics: 'A',
  enthalpy: 'A',
  'organic-fg': 'A',
  separation: 'both',
}
