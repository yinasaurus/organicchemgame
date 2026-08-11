import type { TopicId } from './types'

export const topicTips: Record<TopicId, { tip: string; traps: string[] }> = {
  alkanes: {
    tip: 'Alkanes only do free-radical substitution with Cl₂/Br₂ + UV. No polar reagents.',
    traps: ['Trying to use NaOH or HBr on alkanes', 'Forgetting UV light'],
  },
  alkenes: {
    tip: 'C=C undergoes electrophilic addition. Cold dilute KMnO₄ → diol (purple fades).',
    traps: ['Using hot acidified KMnO₄ when you want a diol', 'Confusing addition with substitution'],
  },
  halogenoalkanes: {
    tip: 'Aqueous NaOH → substitution (alcohol). Ethanolic KOH → elimination (alkene).',
    traps: ['Wrong solvent for the product you want', 'Forgetting “heat under reflux” for NaOH(aq)'],
  },
  alcohols: {
    tip: '1° → aldehyde (distill) or acid (reflux). 2° → ketone. 3° → no oxidation.',
    traps: ['Oxidizing a tertiary alcohol', 'Using distill when you need the carboxylic acid'],
  },
  carbonyls: {
    tip: 'Aldehydes oxidize further; ketones do not (with dichromate/KMnO₄). NaBH₄ reduces both.',
    traps: ['Expecting ketones to give carboxylic acids', 'Using NaBH₄ on acids/nitriles'],
  },
  carboxylicAcids: {
    tip: 'For amides: acid → acyl chloride (PCl₅) → NH₃. Direct NH₃ on RCOOH mainly gives a salt.',
    traps: ['Skipping the acyl chloride step', 'Using acid-catalysed esterification on acyl chlorides'],
  },
  arenes: {
    tip: 'Nitration: conc. HNO₃/H₂SO₄ ~55 °C. Nitro → phenylamine with Sn/HCl then alkali. Side-chain with benzylic H → −COOH (KMnO₄/H⁺).',
    traps: ['Trying electrophilic addition on benzene', 'Forgetting NaOH work-up after Sn/HCl'],
  },
  amines: {
    tip: 'Aliphatic: excess NH₃/ethanol (sealed) or reduce RCN with LiAlH₄. Aromatic: reduce ArNO₂ (Sn/HCl).',
    traps: ['Using NaBH₄ on nitriles', 'Forgetting excess NH₃ (polyalkylation)'],
  },
  aminoAcids: {
    tip: 'Zwitterion in between; acid → cation; base → anion. −COOH can esterify; two AAs condense → peptide.',
    traps: ['Forgetting zwitterion form', 'Thinking NaBH₄ makes peptides'],
  },
  mixed: {
    tip: 'Plan backwards from the target functional group. Each reagent changes one FG at a time.',
    traps: ['Dead-end steps that cannot reach the target', 'Mixing up aqueous vs ethanolic KOH mid-route'],
  },
}
