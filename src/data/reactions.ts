import { COMPOUND_CARBONS } from './compoundCarbons'
import { COMPOUND_LEVELS, REACTION_LEVELS } from './syllabusLevels'
import { lookupWhyNot } from './whyNot'
import type { Compound, Reaction } from './types'

const compoundSeeds: Record<string, Omit<Compound, 'carbons' | 'level'>> = {
  ethane: {
    id: 'ethane',
    name: 'ethane',
    formula: 'CH₃CH₃',
    functionalGroup: 'alkane',
    reactiveSite: 'c-h',
  },
  ethene: {
    id: 'ethene',
    name: 'ethene',
    formula: 'CH₂=CH₂',
    functionalGroup: 'alkene',
    reactiveSite: 'c=c',
  },
  '1,2-dibromoethane': {
    id: '1,2-dibromoethane',
    name: '1,2-dibromoethane',
    formula: 'BrCH₂CH₂Br',
    functionalGroup: 'haloalkane',
    reactiveSite: 'c-br',
  },
  propene: {
    id: 'propene',
    name: 'propene',
    formula: 'CH₃CH=CH₂',
    functionalGroup: 'alkene',
    reactiveSite: 'c=c',
  },
  bromomethane: {
    id: 'bromomethane',
    name: 'bromomethane',
    formula: 'CH₃Br',
    functionalGroup: 'haloalkane',
    reactiveSite: 'c-br',
  },
  bromoethane: {
    id: 'bromoethane',
    name: 'bromoethane',
    formula: 'CH₃CH₂Br',
    functionalGroup: 'haloalkane',
    reactiveSite: 'c-br',
  },
  '1-bromopropane': {
    id: '1-bromopropane',
    name: '1-bromopropane',
    formula: 'CH₃CH₂CH₂Br',
    functionalGroup: 'haloalkane',
    reactiveSite: 'c-br',
  },
  '2-bromopropane': {
    id: '2-bromopropane',
    name: '2-bromopropane',
    formula: 'CH₃CHBrCH₃',
    functionalGroup: 'haloalkane',
    reactiveSite: 'c-br',
  },
  '2-bromo-2-methylpropane': {
    id: '2-bromo-2-methylpropane',
    name: '2-bromo-2-methylpropane',
    formula: '(CH₃)₃CBr',
    functionalGroup: 'haloalkane',
    reactiveSite: 'c-br',
  },
  ethanol: {
    id: 'ethanol',
    name: 'ethanol',
    formula: 'CH₃CH₂OH',
    functionalGroup: 'alcohol',
    alcoholClass: 'primary',
    reactiveSite: 'oh',
  },
  'propan-1-ol': {
    id: 'propan-1-ol',
    name: 'propan-1-ol',
    formula: 'CH₃CH₂CH₂OH',
    functionalGroup: 'alcohol',
    alcoholClass: 'primary',
    reactiveSite: 'oh',
  },
  'propan-2-ol': {
    id: 'propan-2-ol',
    name: 'propan-2-ol',
    formula: 'CH₃CH(OH)CH₃',
    functionalGroup: 'alcohol',
    alcoholClass: 'secondary',
    reactiveSite: 'oh',
  },
  '2-methylpropan-2-ol': {
    id: '2-methylpropan-2-ol',
    name: '2-methylpropan-2-ol',
    formula: '(CH₃)₃COH',
    functionalGroup: 'alcohol',
    alcoholClass: 'tertiary',
    reactiveSite: 'oh',
  },
  'ethane-1,2-diol': {
    id: 'ethane-1,2-diol',
    name: 'ethane-1,2-diol',
    formula: 'HOCH₂CH₂OH',
    functionalGroup: 'diol',
    reactiveSite: 'oh',
  },
  ethanal: {
    id: 'ethanal',
    name: 'ethanal',
    formula: 'CH₃CHO',
    functionalGroup: 'aldehyde',
    reactiveSite: 'carbonyl',
  },
  propanal: {
    id: 'propanal',
    name: 'propanal',
    formula: 'CH₃CH₂CHO',
    functionalGroup: 'aldehyde',
    reactiveSite: 'carbonyl',
  },
  propanone: {
    id: 'propanone',
    name: 'propanone',
    formula: 'CH₃COCH₃',
    functionalGroup: 'ketone',
    reactiveSite: 'carbonyl',
  },
  'ethanoic-acid': {
    id: 'ethanoic-acid',
    name: 'ethanoic acid',
    formula: 'CH₃COOH',
    functionalGroup: 'carboxylicAcid',
    reactiveSite: 'carboxyl',
  },
  'propanoic-acid': {
    id: 'propanoic-acid',
    name: 'propanoic acid',
    formula: 'CH₃CH₂COOH',
    functionalGroup: 'carboxylicAcid',
    reactiveSite: 'carboxyl',
  },
  'ethanoyl-chloride': {
    id: 'ethanoyl-chloride',
    name: 'ethanoyl chloride',
    formula: 'CH₃COCl',
    functionalGroup: 'acylChloride',
    reactiveSite: 'acyl',
  },
  'ethyl-ethanoate': {
    id: 'ethyl-ethanoate',
    name: 'ethyl ethanoate',
    formula: 'CH₃COOCH₂CH₃',
    functionalGroup: 'ester',
    reactiveSite: 'ester',
  },
  ethanamide: {
    id: 'ethanamide',
    name: 'ethanamide',
    formula: 'CH₃CONH₂',
    functionalGroup: 'amide',
    reactiveSite: 'amide',
  },
  ethanenitrile: {
    id: 'ethanenitrile',
    name: 'ethanenitrile',
    formula: 'CH₃CN',
    functionalGroup: 'nitrile',
    reactiveSite: 'cn',
  },
  propanenitrile: {
    id: 'propanenitrile',
    name: 'propanenitrile',
    formula: 'CH₃CH₂CN',
    functionalGroup: 'nitrile',
    reactiveSite: 'cn',
  },
  ethanamine: {
    id: 'ethanamine',
    name: 'ethanamine',
    formula: 'CH₃CH₂NH₂',
    functionalGroup: 'amine',
    reactiveSite: 'nh2',
  },
  'propan-1-amine': {
    id: 'propan-1-amine',
    name: 'propan-1-amine',
    formula: 'CH₃CH₂CH₂NH₂',
    functionalGroup: 'amine',
    reactiveSite: 'nh2',
  },
  benzene: {
    id: 'benzene',
    name: 'benzene',
    formula: 'C₆H₆',
    functionalGroup: 'arene',
    reactiveSite: 'ring',
  },
  methylbenzene: {
    id: 'methylbenzene',
    name: 'methylbenzene',
    formula: 'C₆H₅CH₃',
    functionalGroup: 'arene',
    reactiveSite: 'sidechain',
  },
  nitrobenzene: {
    id: 'nitrobenzene',
    name: 'nitrobenzene',
    formula: 'C₆H₅NO₂',
    functionalGroup: 'arene',
    reactiveSite: 'ring',
  },
  'benzoic-acid': {
    id: 'benzoic-acid',
    name: 'benzoic acid',
    formula: 'C₆H₅COOH',
    functionalGroup: 'carboxylicAcid',
    reactiveSite: 'carboxyl',
  },
  glycine: {
    id: 'glycine',
    name: 'aminoethanoic acid',
    formula: '⁺H₃NCH₂COO⁻',
    functionalGroup: 'aminoAcid',
    reactiveSite: 'aminoacid',
  },
  'glycine-cation': {
    id: 'glycine-cation',
    name: 'aminoethanoic acid (cationic form)',
    formula: '⁺H₃NCH₂COOH',
    functionalGroup: 'aminoAcid',
    reactiveSite: 'aminoacid',
  },
  'glycine-anion': {
    id: 'glycine-anion',
    name: 'aminoethanoic acid (anionic form)',
    formula: 'H₂NCH₂COO⁻',
    functionalGroup: 'aminoAcid',
    reactiveSite: 'aminoacid',
  },
  'glycine-ester': {
    id: 'glycine-ester',
    name: 'ethyl aminoethanoate (ammonium salt)',
    formula: '⁺H₃NCH₂COOCH₂CH₃ (as HSO₄⁻ salt)',
    functionalGroup: 'ester',
    reactiveSite: 'ester',
  },
  glycylglycine: {
    id: 'glycylglycine',
    name: 'glycylglycine',
    formula: 'H₂NCH₂CONHCH₂COOH',
    functionalGroup: 'amide',
    reactiveSite: 'amide',
  },
  phenylamine: {
    id: 'phenylamine',
    name: 'phenylamine',
    formula: 'C₆H₅NH₂',
    functionalGroup: 'amine',
    reactiveSite: 'nh2',
  },
  butanone: {
    id: 'butanone',
    name: 'butanone',
    formula: 'CH₃COCH₂CH₃',
    functionalGroup: 'ketone',
    reactiveSite: 'carbonyl',
  },
  butanal: {
    id: 'butanal',
    name: 'butanal',
    formula: 'CH₃CH₂CH₂CHO',
    functionalGroup: 'aldehyde',
    reactiveSite: 'carbonyl',
  },
  'butan-2-ol': {
    id: 'butan-2-ol',
    name: 'butan-2-ol',
    formula: 'CH₃CH(OH)CH₂CH₃',
    functionalGroup: 'alcohol',
    alcoholClass: 'secondary',
    reactiveSite: 'oh',
  },
  'butan-1-ol': {
    id: 'butan-1-ol',
    name: 'butan-1-ol',
    formula: 'CH₃CH₂CH₂CH₂OH',
    functionalGroup: 'alcohol',
    alcoholClass: 'primary',
    reactiveSite: 'oh',
  },
  'methyl-ethanoate': {
    id: 'methyl-ethanoate',
    name: 'methyl ethanoate',
    formula: 'CH₃COOCH₃',
    functionalGroup: 'ester',
    reactiveSite: 'ester',
  },
  'propanoyl-chloride': {
    id: 'propanoyl-chloride',
    name: 'propanoyl chloride',
    formula: 'CH₃CH₂COCl',
    functionalGroup: 'acylChloride',
    reactiveSite: 'acyl',
  },
  'propyl-ethanoate': {
    id: 'propyl-ethanoate',
    name: 'propyl ethanoate',
    formula: 'CH₃COOCH₂CH₂CH₃',
    functionalGroup: 'ester',
    reactiveSite: 'ester',
  },
}

export const compounds: Record<string, Compound> = Object.fromEntries(
  Object.entries(compoundSeeds).map(([id, c]) => {
    const carbons = COMPOUND_CARBONS[id]
    if (carbons === undefined) {
      throw new Error(`Missing COMPOUND_CARBONS['${id}']`)
    }
    return [id, { ...c, carbons, level: COMPOUND_LEVELS[id] ?? 'A' }]
  }),
)

export const reagents = [
  { id: 'br2-uv', label: 'Br₂ / UV light', shortLabel: 'Br₂ / UV', category: 'radical halogenation', color: '#b45309' },
  { id: 'hbr', label: 'HBr', shortLabel: 'HBr', category: 'electrophilic addition (HX)', color: '#b45309' },
  { id: 'br2-ccl4', label: 'Br₂ in CCl₄', shortLabel: 'Br₂ / CCl₄', category: 'electrophilic addition', color: '#c2410c' },
  { id: 'h2o-hplus', label: 'H₂O(g) / H₃PO₄, heat', shortLabel: 'steam / H⁺', category: 'hydration', color: '#0ea5e9' },
  { id: 'h2-ni', label: 'H₂ / Ni, heat', shortLabel: 'H₂ / Ni', category: 'reduction / hydrogenation', color: '#64748b' },
  { id: 'kmno4-cold', label: 'KMnO₄(aq), cold, dilute', shortLabel: 'cold dil. KMnO₄', category: 'mild oxidation (alkene)', color: '#7c3aed' },
  { id: 'naoh-aq-reflux', label: 'NaOH(aq), heat under reflux', shortLabel: 'NaOH(aq), reflux', category: 'nucleophile / base (aqueous)', color: '#3b82c4' },
  { id: 'koh-ethanol', label: 'KOH / ethanol, heat', shortLabel: 'KOH / ethanol', category: 'base (ethanolic)', color: '#6366f1' },
  { id: 'kcn-ethanol', label: 'KCN / ethanol, heat under reflux', shortLabel: 'KCN / ethanol', category: 'nucleophile (CN⁻)', color: '#0f766e' },
  { id: 'nh3-ethanol', label: 'NH₃ (excess) / ethanol, heat in sealed tube', shortLabel: 'NH₃ / ethanol', category: 'nucleophile (NH₃)', color: '#0369a1' },
  { id: 'cr2o7-distill', label: 'Na₂Cr₂O₇ / H⁺, heat and distill', shortLabel: 'Cr₂O₇²⁻/H⁺, distill', category: 'oxidizing agent (distillation)', color: '#ea580c' },
  { id: 'cr2o7-reflux', label: 'Na₂Cr₂O₇ / H⁺, heat under reflux', shortLabel: 'Cr₂O₇²⁻/H⁺, reflux', category: 'oxidizing agent (reflux)', color: '#c2410c' },
  { id: 'kmno4-reflux', label: 'KMnO₄ / H⁺, heat under reflux', shortLabel: 'KMnO₄ / H⁺, reflux', category: 'oxidizing agent (strong)', color: '#7c3aed' },
  { id: 'nabh4', label: 'NaBH₄', shortLabel: 'NaBH₄', category: 'reducing agent', color: '#059669' },
  { id: 'lialh4', label: 'LiAlH₄ in dry ether, then H₃O⁺', shortLabel: 'LiAlH₄', category: 'strong reducing agent', color: '#047857' },
  { id: 'pcl5', label: 'PCl₅', shortLabel: 'PCl₅', category: 'chlorinating agent', color: '#0d9488' },
  { id: 'alcohol-hplus', label: 'CH₃CH₂OH / H₂SO₄ catalyst, heat', shortLabel: 'EtOH / H⁺, heat', category: 'esterification', color: '#d97706' },
  { id: 'alcohol-acyl', label: 'CH₃CH₂OH', shortLabel: 'ethanol', category: 'nucleophile (alcohol)', color: '#ca8a04' },
  { id: 'nh3-acyl', label: 'NH₃', shortLabel: 'NH₃', category: 'nucleophile (NH₃)', color: '#0284c7' },
  { id: 'h2o-hplus-reflux', label: 'H₂O / H⁺, heat under reflux', shortLabel: 'H₃O⁺, reflux', category: 'acid hydrolysis', color: '#0891b2' },
  { id: 'conc-hno3-h2so4', label: 'conc. HNO₃ / conc. H₂SO₄, 55 °C', shortLabel: 'HNO₃ / H₂SO₄', category: 'electrophilic substitution (nitration)', color: '#dc2626' },
  { id: 'hcl-aa', label: 'HCl(aq)', shortLabel: 'HCl(aq)', category: 'acid', color: '#ef4444' },
  { id: 'naoh-aa', label: 'NaOH(aq)', shortLabel: 'NaOH(aq)', category: 'base (aqueous)', color: '#3b82c4' },
  {
    id: 'condensation',
    label: 'condensation (heat; eliminate H₂O)',
    shortLabel: 'condensation',
    category: 'condensation (peptide)',
    color: '#7c3aed',
  },
  {
    id: 'sn-hcl',
    label: 'Sn / conc. HCl, then NaOH(aq)',
    shortLabel: 'Sn / HCl',
    category: 'reduction (nitro → amine)',
    color: '#64748b',
  },
  {
    id: 'methanol-hplus',
    label: 'CH₃OH / H₂SO₄ catalyst, heat',
    shortLabel: 'MeOH / H⁺, heat',
    category: 'esterification',
    color: '#d97706',
  },
  {
    id: 'propan1ol-acyl',
    label: 'CH₃CH₂CH₂OH',
    shortLabel: 'propan-1-ol',
    category: 'nucleophile (alcohol)',
    color: '#ca8a04',
  },
] as const

export type ReagentId = (typeof reagents)[number]['id']

const reactionSeeds: Array<Omit<Reaction, 'level'> & { level?: Reaction['level'] }> = [
  // Alkanes
  {
    id: 'ethane-bromoethane',
    from: 'ethane',
    to: 'bromoethane',
    reagent: 'Br₂ / UV light',
    conditions: 'UV light',
    reactionType: 'free-radical substitution',
    animation: 'uvHalogenation',
    mechanismNote: 'UV initiates Br· radicals; H on ethane replaced by Br (mixture of products in reality — mono shown here).',
    reagentCategory: 'radical halogenation',
    topics: ['alkanes', 'halogenoalkanes'],
  },
  // Alkenes
  {
    id: 'ethene-bromoethane',
    from: 'ethene',
    to: 'bromoethane',
    reagent: 'HBr',
    conditions: 'room temperature',
    reactionType: 'electrophilic addition',
    animation: 'pipetteAdd',
    mechanismNote: 'HBr adds across the C=C of ethene. Both carbons are equivalent, so only one addition product (bromoethane) forms.',
    reagentCategory: 'electrophilic addition (HX)',
    topics: ['alkenes', 'halogenoalkanes'],
  },
  {
    id: 'propene-2bromopropane',
    from: 'propene',
    to: '2-bromopropane',
    reagent: 'HBr',
    conditions: 'room temperature',
    reactionType: 'electrophilic addition',
    animation: 'pipetteAdd',
    mechanismNote: 'Markovnikov addition: major product is 2-bromopropane.',
    reagentCategory: 'electrophilic addition (HX)',
    topics: ['alkenes', 'halogenoalkanes'],
  },
  {
    id: 'ethene-diol',
    from: 'ethene',
    to: 'ethane-1,2-diol',
    reagent: 'KMnO₄(aq), cold, dilute',
    conditions: 'cold, dilute, aqueous',
    reactionType: 'oxidation (mild)',
    animation: 'oxidationColorChange',
    mechanismNote: 'Cold dilute KMnO₄ hydroxylates the alkene → diol; purple decolorizes.',
    reagentCategory: 'mild oxidation (alkene)',
    topics: ['alkenes'],
  },
  {
    id: 'ethene-dibromo',
    from: 'ethene',
    to: '1,2-dibromoethane',
    reagent: 'Br₂ in CCl₄',
    conditions: 'room temperature, organic solvent',
    reactionType: 'electrophilic addition',
    animation: 'pipetteAdd',
    mechanismNote: 'Br₂ adds across C=C → vicinal dibromide; brown/orange Br₂ decolorizes.',
    reagentCategory: 'electrophilic addition',
    topics: ['alkenes', 'halogenoalkanes'],
  },
  {
    id: 'ethene-ethanol',
    from: 'ethene',
    to: 'ethanol',
    reagent: 'H₂O(g) / H₃PO₄, heat',
    conditions: 'steam / H₃PO₄, high temperature and pressure (industrial)',
    reactionType: 'electrophilic addition (hydration)',
    animation: 'none',
    mechanismNote:
      'Industrial hydration: ethene + steam over H₃PO₄ catalyst at high T and P → ethanol. Not a laboratory reflux.',
    reagentCategory: 'hydration',
    topics: ['alkenes', 'alcohols'],
  },
  {
    id: 'ethene-ethane',
    from: 'ethene',
    to: 'ethane',
    reagent: 'H₂ / Ni, heat',
    conditions: 'Ni catalyst, heat',
    reactionType: 'reduction / hydrogenation',
    animation: 'reduction',
    mechanismNote: 'Catalytic hydrogenation saturates C=C → alkane.',
    reagentCategory: 'reduction / hydrogenation',
    topics: ['alkenes', 'alkanes'],
  },
  // Haloalkanes
  {
    id: 'bromoethane-ethanol',
    from: 'bromoethane',
    to: 'ethanol',
    reagent: 'NaOH(aq), heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'nucleophilic substitution',
    animation: 'reflux',
    mechanismNote: 'Nucleophilic substitution: Br⁻ leaving group replaced by OH⁻ (SN2 for primary haloalkane).',
    reagentCategory: 'nucleophile / base (aqueous)',
    topics: ['alcohols', 'halogenoalkanes'],
  },
  {
    id: '1-bromopropane-propan1ol',
    from: '1-bromopropane',
    to: 'propan-1-ol',
    reagent: 'NaOH(aq), heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'nucleophilic substitution',
    animation: 'reflux',
    mechanismNote: 'Nucleophilic substitution: OH⁻ displaces Br⁻ from the primary carbon.',
    reagentCategory: 'nucleophile / base (aqueous)',
    topics: ['alcohols', 'halogenoalkanes'],
  },
  {
    id: '2-bromopropane-propan2ol',
    from: '2-bromopropane',
    to: 'propan-2-ol',
    reagent: 'NaOH(aq), heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'nucleophilic substitution',
    animation: 'reflux',
    mechanismNote: 'Nucleophilic substitution: secondary haloalkane → secondary alcohol.',
    reagentCategory: 'nucleophile / base (aqueous)',
    topics: ['alcohols', 'halogenoalkanes'],
  },
  {
    id: '2bromo2methyl-tert',
    from: '2-bromo-2-methylpropane',
    to: '2-methylpropan-2-ol',
    reagent: 'NaOH(aq), heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'nucleophilic substitution',
    animation: 'reflux',
    mechanismNote: 'Tertiary haloalkane undergoes SN1 substitution with aqueous NaOH.',
    reagentCategory: 'nucleophile / base (aqueous)',
    topics: ['alcohols', 'halogenoalkanes'],
  },
  {
    id: 'bromoethane-ethene',
    from: 'bromoethane',
    to: 'ethene',
    reagent: 'KOH / ethanol, heat',
    conditions: 'ethanolic KOH, heat',
    reactionType: 'elimination',
    animation: 'reflux',
    mechanismNote: 'Ethanolic KOH favors elimination → alkene (not substitution).',
    reagentCategory: 'base (ethanolic)',
    topics: ['halogenoalkanes', 'alkenes'],
  },
  {
    id: '2bromopropane-propene',
    from: '2-bromopropane',
    to: 'propene',
    reagent: 'KOH / ethanol, heat',
    conditions: 'ethanolic KOH, heat',
    reactionType: 'elimination',
    animation: 'reflux',
    mechanismNote: 'Elimination from secondary haloalkane → propene.',
    reagentCategory: 'base (ethanolic)',
    topics: ['halogenoalkanes', 'alkenes'],
  },
  {
    id: 'bromomethane-nitrile',
    from: 'bromomethane',
    to: 'ethanenitrile',
    reagent: 'KCN / ethanol, heat under reflux',
    conditions: 'ethanolic KCN, heat under reflux',
    reactionType: 'nucleophilic substitution',
    animation: 'reflux',
    mechanismNote:
      'CN⁻ displaces Br⁻; CH₃Br → CH₃CN (ethanenitrile). Chain lengthens by one carbon (+1 C).',
    reagentCategory: 'nucleophile (CN⁻)',
    topics: ['halogenoalkanes', 'amines', 'mixed'],
  },
  {
    id: 'bromoethane-nitrile',
    from: 'bromoethane',
    to: 'propanenitrile',
    reagent: 'KCN / ethanol, heat under reflux',
    conditions: 'ethanolic KCN, heat under reflux',
    reactionType: 'nucleophilic substitution',
    animation: 'reflux',
    mechanismNote:
      'CN⁻ displaces Br⁻; CH₃CH₂Br → CH₃CH₂CN (propanenitrile). Chain lengthens by one carbon (+1 C).',
    reagentCategory: 'nucleophile (CN⁻)',
    topics: ['halogenoalkanes', 'amines', 'mixed'],
  },
  {
    id: 'bromoethane-ethanamine',
    from: 'bromoethane',
    to: 'ethanamine',
    reagent: 'NH₃ (excess) / ethanol, heat in sealed tube',
    conditions: 'excess NH₃, ethanol, heat in sealed tube',
    reactionType: 'nucleophilic substitution',
    animation: 'reflux',
    mechanismNote: 'Excess NH₃ needed to limit further alkylation to secondary/tertiary amines.',
    reagentCategory: 'nucleophile (NH₃)',
    topics: ['halogenoalkanes', 'amines'],
  },
  // Alcohols / carbonyls
  {
    id: 'ethanol-ethanal',
    from: 'ethanol',
    to: 'ethanal',
    reagent: 'Na₂Cr₂O₇ / H⁺, heat and distill',
    conditions: 'heat and distill immediately',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Mild oxidation of primary alcohol → aldehyde; distill so ethanal escapes before further oxidation.',
    reagentCategory: 'oxidizing agent (distillation)',
    topics: ['alcohols', 'carbonyls'],
  },
  {
    id: 'ethanol-ethanoic',
    from: 'ethanol',
    to: 'ethanoic-acid',
    reagent: 'Na₂Cr₂O₇ / H⁺, heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Complete oxidation of primary alcohol under reflux → carboxylic acid (orange Cr₂O₇²⁻ → green Cr³⁺).',
    reagentCategory: 'oxidizing agent (reflux)',
    topics: ['alcohols', 'carboxylicAcids'],
  },
  {
    id: 'ethanol-ethanoic-kmno4',
    from: 'ethanol',
    to: 'ethanoic-acid',
    reagent: 'KMnO₄ / H⁺, heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Acidified KMnO₄ oxidizes primary alcohol fully to carboxylic acid (purple → colorless).',
    reagentCategory: 'oxidizing agent (strong)',
    topics: ['alcohols', 'carboxylicAcids'],
  },
  {
    id: 'ethanal-ethanoic',
    from: 'ethanal',
    to: 'ethanoic-acid',
    reagent: 'Na₂Cr₂O₇ / H⁺, heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Aldehydes are readily oxidized further to carboxylic acids under reflux.',
    reagentCategory: 'oxidizing agent (reflux)',
    topics: ['alcohols', 'carbonyls', 'carboxylicAcids'],
  },
  {
    id: 'ethanal-ethanoic-kmno4',
    from: 'ethanal',
    to: 'ethanoic-acid',
    reagent: 'KMnO₄ / H⁺, heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Aldehyde oxidized to carboxylic acid by acidified KMnO₄.',
    reagentCategory: 'oxidizing agent (strong)',
    topics: ['carbonyls', 'carboxylicAcids'],
  },
  {
    id: 'propan1ol-propanal',
    from: 'propan-1-ol',
    to: 'propanal',
    reagent: 'Na₂Cr₂O₇ / H⁺, heat and distill',
    conditions: 'heat and distill immediately',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Primary alcohol → aldehyde by distillation with acidified dichromate.',
    reagentCategory: 'oxidizing agent (distillation)',
    topics: ['alcohols', 'carbonyls'],
  },
  {
    id: 'propan1ol-propanoic',
    from: 'propan-1-ol',
    to: 'propanoic-acid',
    reagent: 'Na₂Cr₂O₇ / H⁺, heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Primary alcohol oxidized completely under reflux → carboxylic acid.',
    reagentCategory: 'oxidizing agent (reflux)',
    topics: ['alcohols', 'carboxylicAcids'],
  },
  {
    id: 'propanal-propanoic',
    from: 'propanal',
    to: 'propanoic-acid',
    reagent: 'Na₂Cr₂O₇ / H⁺, heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Propanal oxidized further to propanoic acid under reflux.',
    reagentCategory: 'oxidizing agent (reflux)',
    topics: ['carbonyls', 'carboxylicAcids'],
  },
  {
    id: 'propan2ol-propanone',
    from: 'propan-2-ol',
    to: 'propanone',
    reagent: 'Na₂Cr₂O₇ / H⁺, heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Secondary alcohol oxidizes to a ketone; ketones do not oxidize further under these conditions.',
    reagentCategory: 'oxidizing agent (reflux)',
    topics: ['alcohols', 'carbonyls'],
  },
  {
    id: 'propan2ol-propanone-kmno4',
    from: 'propan-2-ol',
    to: 'propanone',
    reagent: 'KMnO₄ / H⁺, heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Secondary alcohol → ketone with acidified KMnO₄.',
    reagentCategory: 'oxidizing agent (strong)',
    topics: ['alcohols', 'carbonyls'],
  },
  {
    id: 'ethanal-ethanol',
    from: 'ethanal',
    to: 'ethanol',
    reagent: 'NaBH₄',
    conditions: 'in aqueous/alcoholic solution',
    reactionType: 'reduction',
    animation: 'reduction',
    mechanismNote: 'NaBH₄ reduces the carbonyl of an aldehyde to a primary alcohol.',
    reagentCategory: 'reducing agent',
    topics: ['alcohols', 'carbonyls'],
  },
  {
    id: 'propanone-propan2ol',
    from: 'propanone',
    to: 'propan-2-ol',
    reagent: 'NaBH₄',
    conditions: 'in aqueous/alcoholic solution',
    reactionType: 'reduction',
    animation: 'reduction',
    mechanismNote: 'NaBH₄ reduces a ketone to a secondary alcohol.',
    reagentCategory: 'reducing agent',
    topics: ['alcohols', 'carbonyls'],
  },
  // Carboxylic acids & derivatives
  {
    id: 'ethanoic-acyl',
    from: 'ethanoic-acid',
    to: 'ethanoyl-chloride',
    reagent: 'PCl₅',
    conditions: 'room temperature',
    reactionType: 'nucleophilic substitution (OH → Cl)',
    animation: 'pipetteAdd',
    mechanismNote: 'PCl₅ converts carboxylic acid → acyl chloride (steamy fumes of HCl).',
    reagentCategory: 'chlorinating agent',
    topics: ['carboxylicAcids'],
  },
  {
    id: 'ethanoic-ester',
    from: 'ethanoic-acid',
    to: 'ethyl-ethanoate',
    reagent: 'CH₃CH₂OH / H₂SO₄ catalyst, heat',
    conditions: 'heat with conc. H₂SO₄ catalyst',
    reactionType: 'esterification',
    animation: 'esterify',
    mechanismNote: 'Equilibrium esterification; acid catalyst + heat; remove water/ester to drive forward.',
    reagentCategory: 'esterification',
    topics: ['carboxylicAcids', 'alcohols'],
    carbonDelta: 2,
  },
  {
    id: 'acyl-ester',
    from: 'ethanoyl-chloride',
    to: 'ethyl-ethanoate',
    reagent: 'CH₃CH₂OH',
    conditions: 'room temperature',
    reactionType: 'nucleophilic acyl substitution',
    animation: 'esterify',
    mechanismNote: 'Acyl chlorides react vigorously with alcohols → ester + HCl (no catalyst needed).',
    reagentCategory: 'nucleophile (alcohol)',
    topics: ['carboxylicAcids'],
    carbonDelta: 2,
  },
  {
    id: 'acyl-amide',
    from: 'ethanoyl-chloride',
    to: 'ethanamide',
    reagent: 'NH₃',
    conditions: 'room temperature',
    reactionType: 'nucleophilic acyl substitution',
    animation: 'pipetteAdd',
    mechanismNote: 'Acyl chloride + NH₃ → primary amide (+ NH₄Cl). Much faster than from carboxylic acid.',
    reagentCategory: 'nucleophile (NH₃)',
    topics: ['carboxylicAcids', 'amines'],
  },
  {
    id: 'nitrile-acid',
    from: 'ethanenitrile',
    to: 'ethanoic-acid',
    reagent: 'H₂O / H⁺, heat under reflux',
    conditions: 'acid hydrolysis, heat under reflux',
    reactionType: 'hydrolysis',
    animation: 'reflux',
    mechanismNote: 'Nitriles hydrolyse under acid reflux → carboxylic acid (+ NH₄⁺).',
    reagentCategory: 'acid hydrolysis',
    topics: ['carboxylicAcids', 'amines', 'mixed'],
  },
  {
    id: 'nitrile-amine',
    from: 'ethanenitrile',
    to: 'ethanamine',
    reagent: 'LiAlH₄ in dry ether, then H₃O⁺',
    conditions: 'dry ether, then dilute acid',
    reactionType: 'reduction',
    animation: 'reduction',
    mechanismNote: 'LiAlH₄ reduces nitrile → primary amine (NaBH₄ is not strong enough).',
    reagentCategory: 'strong reducing agent',
    topics: ['amines', 'mixed'],
  },
  {
    id: 'propanenitrile-acid',
    from: 'propanenitrile',
    to: 'propanoic-acid',
    reagent: 'H₂O / H⁺, heat under reflux',
    conditions: 'acid hydrolysis, heat under reflux',
    reactionType: 'hydrolysis',
    animation: 'reflux',
    mechanismNote: 'Propanenitrile hydrolyses under acid reflux → propanoic acid (+ NH₄⁺).',
    reagentCategory: 'acid hydrolysis',
    topics: ['carboxylicAcids', 'amines', 'mixed'],
  },
  {
    id: 'propanenitrile-amine',
    from: 'propanenitrile',
    to: 'propan-1-amine',
    reagent: 'LiAlH₄ in dry ether, then H₃O⁺',
    conditions: 'dry ether, then dilute acid',
    reactionType: 'reduction',
    animation: 'reduction',
    mechanismNote: 'LiAlH₄ reduces propanenitrile → propan-1-amine.',
    reagentCategory: 'strong reducing agent',
    topics: ['amines', 'mixed'],
  },
  {
    id: 'ester-acid',
    from: 'ethyl-ethanoate',
    to: 'ethanoic-acid',
    reagent: 'H₂O / H⁺, heat under reflux',
    conditions: 'acid hydrolysis, heat under reflux',
    reactionType: 'hydrolysis',
    animation: 'reflux',
    mechanismNote: 'Acid hydrolysis of ester → carboxylic acid + alcohol (reversible).',
    reagentCategory: 'acid hydrolysis',
    topics: ['carboxylicAcids'],
    carbonDelta: -2,
  },
  // Arenes
  {
    id: 'benzene-nitro',
    from: 'benzene',
    to: 'nitrobenzene',
    reagent: 'conc. HNO₃ / conc. H₂SO₄, 55 °C',
    conditions: '55 °C',
    reactionType: 'electrophilic substitution (nitration)',
    animation: 'reflux',
    mechanismNote: 'H₂SO₄ generates NO₂⁺ electrophile; substitutes on the ring.',
    reagentCategory: 'electrophilic substitution (nitration)',
    topics: ['arenes'],
  },
  {
    id: 'methylbenzene-benzoic',
    from: 'methylbenzene',
    to: 'benzoic-acid',
    reagent: 'KMnO₄ / H⁺, heat under reflux',
    conditions: 'heat under reflux',
    reactionType: 'side-chain oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Alkyl side-chain (with benzylic H) oxidized to −COOH regardless of chain length.',
    reagentCategory: 'oxidizing agent (strong)',
    topics: ['arenes', 'carboxylicAcids'],
  },
  // Amino acids
  {
    id: 'glycine-ester',
    from: 'glycine',
    to: 'glycine-ester',
    reagent: 'CH₃CH₂OH / H₂SO₄ catalyst, heat',
    conditions: 'heat with acid catalyst',
    reactionType: 'esterification',
    animation: 'esterify',
    mechanismNote:
      'Under H₂SO₄ catalysis the −COOH is esterified and the −NH₂ is protonated → ethyl aminoethanoate as the ammonium (HSO₄⁻) salt. Free amine ester needs a later neutralisation step (not modelled here).',
    reagentCategory: 'esterification',
    topics: ['aminoAcids'],
    carbonDelta: 2,
  },
  {
    id: 'glycine-to-cation',
    from: 'glycine',
    to: 'glycine-cation',
    reagent: 'HCl(aq)',
    conditions: 'aqueous acid',
    reactionType: 'acid-base',
    animation: 'titrate',
    mechanismNote:
      'In acid, the zwitterion’s −COO⁻ is protonated → cationic form ⁺H₃N−CH₂−COOH.',
    reagentCategory: 'acid',
    topics: ['aminoAcids'],
  },
  {
    id: 'glycine-to-anion',
    from: 'glycine',
    to: 'glycine-anion',
    reagent: 'NaOH(aq)',
    conditions: 'aqueous base',
    reactionType: 'acid-base',
    animation: 'titrate',
    mechanismNote:
      'In base, the zwitterion’s −NH₃⁺ is deprotonated → anionic form H₂N−CH₂−COO⁻.',
    reagentCategory: 'base (aqueous)',
    topics: ['aminoAcids'],
  },
  {
    id: 'cation-to-zwitterion',
    from: 'glycine-cation',
    to: 'glycine',
    reagent: 'NaOH(aq)',
    conditions: 'aqueous base (to isoelectric region)',
    reactionType: 'acid-base',
    animation: 'titrate',
    mechanismNote: 'Adding base deprotonates −COOH of the cation → zwitterion.',
    reagentCategory: 'base (aqueous)',
    topics: ['aminoAcids'],
  },
  {
    id: 'anion-to-zwitterion',
    from: 'glycine-anion',
    to: 'glycine',
    reagent: 'HCl(aq)',
    conditions: 'aqueous acid (to isoelectric region)',
    reactionType: 'acid-base',
    animation: 'titrate',
    mechanismNote: 'Adding acid protonates −NH₂ of the anion → zwitterion.',
    reagentCategory: 'acid',
    topics: ['aminoAcids'],
  },
  {
    id: 'glycine-peptide',
    from: 'glycine',
    to: 'glycylglycine',
    reagent: 'condensation (heat; eliminate H₂O)',
    conditions: 'condensation; eliminate water',
    reactionType: 'condensation',
    animation: 'esterify',
    mechanismNote:
      'Two aminoethanoic acid units join: −COOH of one + −NH₂ of the other → peptide (amide) bond + H₂O.',
    reagentCategory: 'condensation (peptide)',
    topics: ['aminoAcids'],
    carbonDelta: 2,
  },
  // Extra H2 routes
  {
    id: 'nitrobenzene-phenylamine',
    from: 'nitrobenzene',
    to: 'phenylamine',
    reagent: 'Sn / conc. HCl, then NaOH(aq)',
    conditions: 'Sn / conc. HCl, then alkali to liberate free amine',
    reactionType: 'reduction (nitro)',
    animation: 'reduction',
    mechanismNote: 'Nitrobenzene is reduced to phenylamine; NaOH frees the amine from the salt.',
    reagentCategory: 'reduction (nitro → amine)',
    topics: ['arenes', 'amines'],
  },
  {
    id: 'butan2ol-butanone',
    from: 'butan-2-ol',
    to: 'butanone',
    reagent: 'Na₂Cr₂O₇ / H⁺, heat under reflux',
    conditions: 'acidified dichromate, reflux',
    reactionType: 'oxidation',
    animation: 'oxidationColorChange',
    mechanismNote: 'Secondary alcohol → ketone; orange Cr₂O₇²⁻ → green Cr³⁺.',
    reagentCategory: 'oxidizing agent (reflux)',
    topics: ['alcohols', 'carbonyls'],
  },
  {
    id: 'butanone-butan2ol',
    from: 'butanone',
    to: 'butan-2-ol',
    reagent: 'NaBH₄',
    conditions: 'aqueous / alcoholic NaBH₄',
    reactionType: 'reduction',
    animation: 'reduction',
    mechanismNote: 'NaBH₄ reduces ketone → secondary alcohol.',
    reagentCategory: 'reducing agent',
    topics: ['alcohols', 'carbonyls'],
  },
  {
    id: 'butan1ol-butanal',
    from: 'butan-1-ol',
    to: 'butanal',
    reagent: 'Na₂Cr₂O₇ / H⁺, heat and distill',
    conditions: 'distill aldehyde as formed',
    reactionType: 'oxidation (partial)',
    animation: 'oxidationColorChange',
    mechanismNote: 'Primary alcohol → aldehyde if distilled; reflux would give acid.',
    reagentCategory: 'oxidizing agent (distillation)',
    topics: ['alcohols', 'carbonyls'],
  },
  {
    id: 'butanal-butan1ol',
    from: 'butanal',
    to: 'butan-1-ol',
    reagent: 'NaBH₄',
    conditions: 'NaBH₄',
    reactionType: 'reduction',
    animation: 'reduction',
    mechanismNote: 'Aldehyde → primary alcohol.',
    reagentCategory: 'reducing agent',
    topics: ['alcohols', 'carbonyls'],
  },
  {
    id: 'ethanoic-methyl-ester',
    from: 'ethanoic-acid',
    to: 'methyl-ethanoate',
    reagent: 'CH₃OH / H₂SO₄ catalyst, heat',
    conditions: 'concentrated H₂SO₄ catalyst, heat',
    reactionType: 'esterification',
    animation: 'esterify',
    mechanismNote: 'Fischer esterification with methanol → methyl ethanoate.',
    reagentCategory: 'esterification',
    topics: ['carboxylicAcids'],
    carbonDelta: 1,
  },
  {
    id: 'methyl-ester-acid',
    from: 'methyl-ethanoate',
    to: 'ethanoic-acid',
    reagent: 'H₂O / H⁺, heat under reflux',
    conditions: 'acid hydrolysis, reflux',
    reactionType: 'hydrolysis',
    animation: 'reflux',
    mechanismNote: 'Acid hydrolysis of ester → carboxylic acid + methanol.',
    reagentCategory: 'acid hydrolysis',
    topics: ['carboxylicAcids'],
    carbonDelta: -1,
  },
  {
    id: 'propanoic-acyl',
    from: 'propanoic-acid',
    to: 'propanoyl-chloride',
    reagent: 'PCl₅',
    conditions: 'room temperature; steamy fumes of HCl',
    reactionType: 'nucleophilic substitution at acyl',
    animation: 'pipetteAdd',
    mechanismNote: '−OH of acid replaced by Cl → acyl chloride.',
    reagentCategory: 'chlorinating agent',
    topics: ['carboxylicAcids'],
  },
  {
    id: 'acyl-propyl-ester',
    from: 'ethanoyl-chloride',
    to: 'propyl-ethanoate',
    reagent: 'CH₃CH₂CH₂OH',
    conditions: 'room temperature',
    reactionType: 'nucleophilic addition-elimination',
    animation: 'esterify',
    mechanismNote: 'Acyl chloride + propan-1-ol → propyl ethanoate + HCl.',
    reagentCategory: 'nucleophile (alcohol)',
    topics: ['carboxylicAcids'],
    carbonDelta: 3,
  },
]

export const reactions: Reaction[] = reactionSeeds.map((r) => ({
  ...r,
  level: r.level ?? REACTION_LEVELS[r.id] ?? 'A',
}))

export function getWrongAnswerFeedback(compoundId: string, reagentLabel: string): string {
  const compound = compounds[compoundId]
  if (!compound) return 'That reagent does not advance this synthesis route.'

  const why = lookupWhyNot(compound.functionalGroup, reagentLabel)
  if (why && !why.startsWith('TODO:')) {
    return why
  }

  const isOxidant =
    reagentLabel.includes('Cr₂O₇') ||
    reagentLabel.includes('KMnO₄') ||
    reagentLabel.includes('Cr2O7')
  const isStrongOxidant = isOxidant && (reagentLabel.includes('reflux') || reagentLabel.includes('H⁺'))
  const isColdKmno4 = reagentLabel.includes('cold')
  const isAqueousNaOH = reagentLabel.includes('NaOH(aq)')
  const isEthanolicKOH = reagentLabel.includes('KOH') && reagentLabel.includes('ethanol')
  const isReductant = reagentLabel.includes('NaBH₄') || reagentLabel.includes('NaBH4')
  const isLiAlH4 = reagentLabel.includes('LiAlH₄') || reagentLabel.includes('LiAlH4')
  const isPCl5 = reagentLabel.includes('PCl₅') || reagentLabel.includes('PCl5')
  const isHBr = reagentLabel === 'HBr'
  const isUv = reagentLabel.includes('UV')
  const isNh3 = reagentLabel.includes('NH₃') || reagentLabel.includes('NH3')

  if (compound.alcoholClass === 'tertiary' && isOxidant) {
    return 'No reaction — tertiary alcohols cannot be oxidized by acidified dichromate or KMnO₄ (no H on the C bearing the OH).'
  }
  if (compound.functionalGroup === 'ketone' && isOxidant && !isColdKmno4) {
    return 'Ketones are not oxidized further by acidified dichromate or KMnO₄ under these conditions.'
  }
  if (compound.functionalGroup === 'carboxylicAcid' && isOxidant && compound.id !== 'methylbenzene') {
    return 'Carboxylic acids are already fully oxidized at this carbon — no further oxidation with these reagents.'
  }
  if (compound.functionalGroup === 'alcohol' && isAqueousNaOH && reagentLabel.includes('reflux')) {
    return 'Aqueous NaOH does not convert alcohols this way. NaOH(aq), reflux is used on haloalkanes for substitution.'
  }
  if (compound.functionalGroup === 'haloalkane' && reagentLabel === 'NaOH(aq)') {
    return 'Almost — substitution needs NaOH(aq), heat under reflux (A-level conditions), not just NaOH(aq) alone.'
  }
  if (compound.functionalGroup === 'haloalkane' && isEthanolicKOH) {
    return 'Ethanolic KOH causes elimination (→ alkene). Aqueous NaOH gives substitution (→ alcohol). Check which product you need.'
  }
  if (compound.functionalGroup === 'haloalkane' && isOxidant) {
    return 'Oxidizing agents act on alcohols/aldehydes/side-chains, not haloalkanes. Convert the functional group first.'
  }
  if (compound.functionalGroup === 'alkene' && isAqueousNaOH) {
    return 'Alkenes do not undergo nucleophilic substitution with NaOH. Try electrophilic addition (e.g. HBr) or hydration.'
  }
  if (compound.functionalGroup === 'alkane' && !isUv) {
    return 'Alkanes are unreactive toward polar reagents. Free-radical substitution needs Cl₂/Br₂ with UV light.'
  }
  if (compound.functionalGroup === 'alkene' && isUv) {
    return 'UV + Br₂ on alkenes is not the standard H2 pathway taught here — use electrophilic addition (HBr or Br₂ in CCl₄) instead.'
  }
  if (compound.functionalGroup === 'arene' && isHBr) {
    return 'Benzene does not add HBr under normal conditions (would destroy aromaticity). Use electrophilic substitution (e.g. nitration).'
  }
  if (compound.functionalGroup === 'carboxylicAcid' && isNh3 && !reagentLabel.includes('ethanol')) {
    return 'Carboxylic acids + NH₃ give ammonium salts, not amides, unless heated strongly. Convert to the acyl chloride first for a clean amide.'
  }
  if (compound.functionalGroup === 'nitrile' && isReductant) {
    return 'NaBH₄ cannot reduce nitriles. Use LiAlH₄ in dry ether (then H₃O⁺) for RCN → RCH₂NH₂.'
  }
  if (compound.functionalGroup === 'carboxylicAcid' && isReductant) {
    return 'NaBH₄ is not strong enough to reduce carboxylic acids. LiAlH₄ would be needed.'
  }
  if (
    (compound.functionalGroup === 'alcohol' || compound.functionalGroup === 'haloalkane') &&
    isReductant
  ) {
    return 'NaBH₄ reduces carbonyls (aldehydes/ketones). It does not reduce alcohols or haloalkanes.'
  }
  if (isPCl5 && compound.functionalGroup !== 'carboxylicAcid') {
    return 'In this game PCl₅ is only wired for carboxylic acids → acyl chlorides (steamy HCl). Alcohol → chloroalkane with PCl₅ is not available for alcohols in this game.'
  }
  if (isHBr && compound.functionalGroup === 'alcohol') {
    return 'HBr can convert alcohols to bromoalkanes, but that reagent path is not wired for this puzzle — try a different step toward the target.'
  }
  if (isHBr && compound.functionalGroup !== 'alkene' && compound.functionalGroup !== 'alcohol') {
    return 'HBr is for electrophilic addition to alkenes (or converting alcohols). Your current functional group does not react usefully with HBr here.'
  }
  if (isColdKmno4 && compound.functionalGroup !== 'alkene') {
    return 'Cold dilute KMnO₄ is the test/reagent for alkenes → diols. It is not the reflux oxidation used on alcohols.'
  }
  if (isStrongOxidant && compound.functionalGroup === 'alkene') {
    return 'Hot acidified KMnO₄ cleaves alkenes (oxidative cleavage) — not the cold dilute diol path. For a diol use cold dilute KMnO₄.'
  }
  if (isLiAlH4 && compound.functionalGroup === 'aldehyde') {
    return 'LiAlH₄ would work, but NaBH₄ is the usual A-level choice for aldehydes/ketones. Check the shelf for NaBH₄.'
  }
  if (compound.functionalGroup === 'acylChloride' && reagentLabel.includes('H₂SO₄')) {
    return 'Acyl chlorides do not need acid-catalysed esterification — they react directly with alcohols at room temperature.'
  }

  if (compound.functionalGroup === 'aminoAcid') {
    if (isOxidant) {
      return 'Do not oxidize amino acids with dichromate/KMnO₄ in this topic — focus on acid–base forms, esterification, and condensation.'
    }
    if (reagentLabel.includes('condensation') && compoundId !== 'glycine') {
      return 'Peptide formation here is modelled from the zwitterion (aminoethanoic acid), not from the fully protonated/deprotonated ions.'
    }
    if (isReductant || isLiAlH4) {
      return 'Reducing agents are not used to make peptides or change AA charge forms in the H2 syllabus treatment.'
    }
    if (reagentLabel.includes('reflux') && isAqueousNaOH) {
      return 'For amino acid charge forms, use dilute NaOH(aq) or HCl(aq) — not heat under reflux (that wording is for haloalkane substitution).'
    }
  }

  return `No productive reaction with ${reagentLabel.split(',')[0]} on ${compound.name} toward the target. Think about the functional group present.`
}

export { puzzles } from './puzzles'

export function getCompound(id: string): Compound {
  const c = compounds[id]
  if (!c) throw new Error(`Unknown compound: ${id}`)
  return c
}
