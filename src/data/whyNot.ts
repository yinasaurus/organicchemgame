import type { FunctionalGroup } from './types'

/**
 * Authored "why this reagent fails / gives a different product"
 * keyed by `${functionalGroup}::${reagentLabel}`.
 * Use `TODO: …` when unsure — never invent chemistry.
 */
export const whyNot: Record<string, string> = {
  'alkane::NaOH(aq), heat under reflux':
    'Alkanes do not react with aqueous NaOH — they need free-radical halogenation (Br₂ / UV).',
  'alkane::HBr': 'Alkanes do not add HBr. Free-radical substitution needs Br₂ with UV light.',
  'alkane::KMnO₄(aq), cold, dilute': 'Cold dilute KMnO₄ is for alkenes (→ diol), not alkanes.',
  'alkene::NaOH(aq), heat under reflux':
    'Alkenes do not undergo nucleophilic substitution with NaOH. Use electrophilic addition (e.g. HBr) or hydration.',
  'alkene::KMnO₄ / H⁺, heat under reflux':
    'Hot acidified KMnO₄ cleaves the C=C (oxidative cleavage) — not the cold dilute path to a diol.',
  'alkene::Br₂ / UV light':
    'UV + Br₂ is the free-radical path for alkanes. On alkenes use electrophilic addition (Br₂ in CCl₄ or HBr).',
  'alkene::NaBH₄': 'NaBH₄ reduces carbonyls, not C=C bonds.',
  'haloalkane::NaOH(aq)':
    'Almost — substitution needs NaOH(aq), heat under reflux (not NaOH(aq) alone at room temperature).',
  'haloalkane::KOH / ethanol, heat':
    'Ethanolic KOH causes elimination (→ alkene). Aqueous NaOH gives substitution (→ alcohol). Check which product you need.',
  'haloalkane::Na₂Cr₂O₇ / H⁺, heat under reflux':
    'Oxidizing agents act on alcohols/aldehydes/side-chains, not haloalkanes. Convert the functional group first.',
  'haloalkane::NaBH₄': 'NaBH₄ does not reduce haloalkanes in the H2 pathways used here.',
  'alcohol::NaOH(aq), heat under reflux':
    'Aqueous NaOH does not convert alcohols this way — that reagent is for haloalkane substitution.',
  'alcohol::KOH / ethanol, heat':
    'TODO: confirm whether ethanolic KOH is taught for alcohol dehydration vs conc. H₂SO₄ / Al₂O₃ in this syllabus set.',
  'alcohol::NaBH₄': 'NaBH₄ reduces carbonyls. It does not reduce alcohols.',
  'alcohol::HBr':
    'TODO: HBr can form bromoalkanes from alcohols, but that path may not be wired in this game — use a mapped route.',
  'aldehyde::Na₂Cr₂O₇ / H⁺, heat and distill':
    'Distillation conditions keep the aldehyde from oxidizing further when making it from a primary alcohol — for aldehyde → acid use reflux oxidation.',
  'ketone::Na₂Cr₂O₇ / H⁺, heat under reflux':
    'Ketones are not oxidized further by acidified dichromate under these conditions.',
  'ketone::KMnO₄ / H⁺, heat under reflux':
    'Ketones are not oxidized further by acidified KMnO₄ under these conditions.',
  'carboxylicAcid::NaBH₄': 'NaBH₄ is not strong enough to reduce carboxylic acids.',
  'carboxylicAcid::NH₃':
    'Carboxylic acids + NH₃ give ammonium salts (not amides) under mild conditions. Convert to the acyl chloride first for a clean amide.',
  'acylChloride::CH₃CH₂OH / H₂SO₄ catalyst, heat':
    'Acyl chlorides react directly with alcohols at room temperature — no acid-catalysed Fischer conditions needed.',
  'nitrile::NaBH₄': 'NaBH₄ cannot reduce nitriles. Use LiAlH₄ in dry ether (then H₃O⁺).',
  'arene::HBr': 'Benzene does not add HBr under normal conditions (would destroy aromaticity). Use electrophilic substitution (e.g. nitration).',
  'ester::NaBH₄': 'TODO: confirm whether ester reduction with NaBH₄ is expected in this syllabus set (usually LiAlH₄ / not NaBH₄).',
  'amide::NaBH₄': 'TODO: amide reduction is not typically NaBH₄ at A-level — check intended reagent.',
  'aminoAcid::Na₂Cr₂O₇ / H⁺, heat under reflux':
    'Do not oxidize amino acids with dichromate in this topic — focus on acid–base forms, esterification, and condensation.',
  'aminoAcid::NaBH₄':
    'Reducing agents are not used to make peptides or change amino-acid charge forms in the H2 treatment here.',
  'diol::NaBH₄': 'TODO: diol + NaBH₄ — no useful FG change toward typical targets here.',
}

export function whyNotKey(functionalGroup: FunctionalGroup, reagentLabel: string): string {
  return `${functionalGroup}::${reagentLabel}`
}

export function lookupWhyNot(
  functionalGroup: FunctionalGroup,
  reagentLabel: string,
): string | undefined {
  return whyNot[whyNotKey(functionalGroup, reagentLabel)]
}

export function parseWhyNotKey(key: string): {
  functionalGroup: string
  reagentKey: string
} {
  const idx = key.indexOf('::')
  if (idx < 0) return { functionalGroup: key, reagentKey: '' }
  return { functionalGroup: key.slice(0, idx), reagentKey: key.slice(idx + 2) }
}
