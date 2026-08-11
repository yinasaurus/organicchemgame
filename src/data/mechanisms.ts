/** Exam-paper style mechanism teaching diagrams */

export type MechanismDiagramKind =
  | 'sn2'
  | 'sn1'
  | 'e2'
  | 'addition'
  | 'radical'
  | 'carbonyl'
  | 'nitration'
  | 'acyl'
  | 'generic'

export interface MechanismDiagram {
  title: string
  steps: string[]
  diagram: MechanismDiagramKind
  /** Extra exam-style panels shown under the diagram */
  examPanels?: Array<{ heading: string; body: string }>
}

const table: Record<string, MechanismDiagram> = {
  'nucleophilic substitution': {
    title: 'Nucleophilic substitution — SN1 vs SN2',
    steps: [
      'Primary haloalkanes: usually SN2 — Nu⁻ attacks from the backside; leaving group leaves in one step → inversion of configuration.',
      'Tertiary haloalkanes: usually SN1 — X leaves first → planar carbocation; Nu⁻ can attack from either face → racemic mixture if the C is chiral.',
      'Secondary: either pathway possible; conditions and Nu strength matter.',
    ],
    diagram: 'sn2',
    examPanels: [
      {
        heading: 'SN2 (backside attack)',
        body: 'Nu⁻ approaches 180° from C–X. Transition state is pentacoordinate. Product has inverted stereochemistry at that carbon. Favoured by primary RX + strong Nu (e.g. OH⁻, CN⁻).',
      },
      {
        heading: 'SN1 (planar carbocation)',
        body: 'Rate-determining step: C–X bond breaks → R⁺. Nu⁻ then attacks front OR back face equally → racemisation. Favoured by tertiary RX + polar protic solvent.',
      },
      {
        heading: 'What NOT to draw',
        body: 'Do not draw frontside SN2 as the main path in A-level — examiners expect backside attack for SN2. Front/back competition is the SN1 story.',
      },
    ],
  },
  elimination: {
    title: 'Elimination (E2-style with ethanolic KOH)',
    steps: [
      'Base abstracts a β-hydrogen.',
      'Electrons form C=C as X⁻ leaves (anti-periplanar preference in more advanced treatments).',
      'Ethanolic KOH → elimination; aqueous NaOH → substitution. Solvent is the exam discriminant.',
    ],
    diagram: 'e2',
    examPanels: [
      {
        heading: 'Exam wording',
        body: 'Write “KOH / ethanol, heat” for elimination. “NaOH(aq), heat under reflux” for substitution to alcohol.',
      },
    ],
  },
  'electrophilic addition': {
    title: 'Electrophilic addition to C=C',
    steps: [
      'π bond attacks electrophile (e.g. Hδ+ of HBr) → carbocation on the more substituted C (Markovnikov).',
      'Nucleophile (Br⁻) attacks the carbocation.',
      'For Br₂: cyclic bromonium ion intermediate; anti addition (A-level often just requires addition product).',
    ],
    diagram: 'addition',
  },
  'electrophilic addition (hydration)': {
    title: 'Acid-catalysed hydration of alkenes',
    steps: [
      'Protonation of C=C → carbocation.',
      'H₂O attacks; deprotonation gives alcohol.',
    ],
    diagram: 'addition',
  },
  'free-radical substitution': {
    title: 'Free-radical substitution (draw all three stages)',
    steps: [
      'Initiation: UV light homolyses Br–Br → 2 Br· (single-headed arrows).',
      'Propagation 1: Br· abstracts H from alkane → R· + HBr.',
      'Propagation 2: R· + Br₂ → RBr + Br· (chain continues).',
      'Termination: any two radicals combine (Br·+Br·, R·+Br·, R·+R·).',
    ],
    diagram: 'radical',
    examPanels: [
      {
        heading: 'Initiation (must show UV)',
        body: 'Br–Br → 2 Br·   Conditions: UV light. Use fish-hook (single-headed) curly arrows.',
      },
      {
        heading: 'Propagation (the chain)',
        body: '① Br· + CH₃CH₃ → ·CH₂CH₃ + HBr\n② ·CH₂CH₃ + Br₂ → CH₃CH₂Br + Br·\nOverall: CH₃CH₃ + Br₂ → CH₃CH₂Br + HBr (mono shown; poly-substitution also possible).',
      },
      {
        heading: 'Termination',
        body: 'Br· + Br· → Br₂ ;  R· + Br· → RBr ;  R· + R· → R–R. Stops the chain.',
      },
    ],
  },
  oxidation: {
    title: 'Oxidation of alcohols / aldehydes',
    steps: [
      '1° alcohol → aldehyde (distill) → carboxylic acid (reflux).',
      '2° alcohol → ketone only.',
      '3° alcohol: no reaction (no H on C–OH carbon).',
      'Cr₂O₇²⁻ orange → Cr³⁺ green; MnO₄⁻ purple → colourless Mn²⁺.',
    ],
    diagram: 'carbonyl',
  },
  'oxidation (mild)': {
    title: 'Mild oxidation of alkenes (cold dilute KMnO₄)',
    steps: [
      'Adds two OH groups across C=C → diol.',
      'Purple decolorises — classic unsaturation test.',
    ],
    diagram: 'addition',
  },
  'side-chain oxidation': {
    title: 'Side-chain oxidation of alkylarenes',
    steps: [
      'Any alkyl side-chain with ≥1 benzylic H → −COOH with acidified KMnO₄ / reflux.',
      'Whole chain becomes −COOH (A-level expectation).',
    ],
    diagram: 'generic',
  },
  reduction: {
    title: 'Reduction of carbonyls / nitriles',
    steps: [
      'NaBH₄: aldehyde → 1° alcohol; ketone → 2° alcohol. Nu⁻ is H⁻ to Cδ+ of C=O.',
      'NaBH₄ does not reduce RCOOH or RCN.',
      'LiAlH₄ (dry ether, then H₃O⁺): reduces nitriles → primary amines.',
    ],
    diagram: 'carbonyl',
  },
  'reduction / hydrogenation': {
    title: 'Catalytic hydrogenation',
    steps: ['H₂ / Ni adds across C=C → alkane.'],
    diagram: 'addition',
  },
  esterification: {
    title: 'Esterification',
    steps: [
      'RCOOH + R′OH ⇌ RCOOR′ + H₂O (conc. H₂SO₄, heat).',
      'Equilibrium — remove water/ester to improve yield.',
    ],
    diagram: 'acyl',
  },
  'nucleophilic acyl substitution': {
    title: 'Nucleophilic acyl substitution',
    steps: [
      'Nu attacks C=O of acyl chloride → tetrahedral intermediate.',
      'Cl⁻ leaves; C=O reforms. Much faster than from RCOOH.',
    ],
    diagram: 'acyl',
  },
  'nucleophilic substitution (OH → Cl)': {
    title: 'Carboxylic acid → acyl chloride (PCl₅)',
    steps: ['PCl₅ replaces −OH with −Cl; steamy fumes of HCl.'],
    diagram: 'acyl',
  },
  'electrophilic substitution (nitration)': {
    title: 'Nitration of benzene',
    steps: [
      'Generate NO₂⁺ with conc. HNO₃ / conc. H₂SO₄.',
      'NO₂⁺ attacked by benzene → arenium ion; lose H⁺ → nitrobenzene (~55 °C).',
    ],
    diagram: 'nitration',
  },
  hydrolysis: {
    title: 'Acid hydrolysis',
    steps: [
      'Nitriles: RCN → RCOOH (+ NH₄⁺) under acid reflux.',
      'Esters: reverse of esterification under acid reflux.',
    ],
    diagram: 'acyl',
  },
  'acid-base': {
    title: 'Amino acid acid–base forms',
    steps: [
      'Zwitterion near isoelectric point: ⁺H₃N−CH(R)−COO⁻.',
      'Acid → cation; base → anion.',
    ],
    diagram: 'generic',
  },
  condensation: {
    title: 'Peptide bond (condensation)',
    steps: [
      '−COOH of one AA + −NH₂ of another → amide link + H₂O.',
      'The C–N bond is the peptide bond.',
    ],
    diagram: 'acyl',
  },
}

export function getMechanism(reactionType: string): MechanismDiagram {
  return (
    table[reactionType] ?? {
      title: reactionType,
      steps: ['Follow reagents and conditions exactly as in the Singapore A-level mark scheme.'],
      diagram: 'generic',
    }
  )
}
