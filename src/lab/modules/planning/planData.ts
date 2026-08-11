export type PlanProblem = {
  id: string
  title: string
  brief: string
  level: 'O' | 'A'
  modelAnswerPoints: string[]
  starterPrompt: string
}

export const PLAN_PROBLEMS: PlanProblem[] = [
  {
    id: 'plan-salt-prep',
    title: 'Prepare a pure dry sample of copper(II) sulfate crystals',
    brief:
      'You are given copper(II) oxide and dilute sulfuric acid. Plan a method to obtain pure dry CuSO₄·5H₂O crystals.',
    level: 'O',
    starterPrompt: 'Write a stepwise method a student could follow in the school lab…',
    modelAnswerPoints: [
      'Add excess CuO to warm dilute H₂SO₄ (or heat gently) so acid is fully used',
      'Filter to remove unreacted excess CuO',
      'Heat filtrate to evaporate until crystallisation point / saturated',
      'Cool to form crystals',
      'Filter crystals and wash with cold distilled water',
      'Dry between filter papers / in a warm oven / desiccator',
    ],
  },
  {
    id: 'plan-rate-marble',
    title: 'Investigate effect of concentration on rate (marble chips + HCl)',
    brief:
      'Plan an experiment to show how changing HCl concentration affects rate, collecting CO₂ with a gas syringe.',
    level: 'A',
    starterPrompt: 'Outline apparatus, variables, procedure, and how you process results…',
    modelAnswerPoints: [
      'Identify independent variable (HCl concentration) and dependent variable (rate / volume–time)',
      'Control variables: mass/size of marble chips, temperature, total volume, same apparatus',
      'Use gas syringe (or mass loss) to measure CO₂ vs time',
      'Repeat for several concentrations; duplicate runs for reliability',
      'Plot graph / calculate initial rate from gradient',
      'Safety: dilute acid irritant; eye protection',
    ],
  },
  {
    id: 'plan-qa-unknown',
    title: 'Identify an unknown cation using NaOH and aq. NH₃',
    brief:
      'Plan how you would distinguish whether an unknown solution contains Cu²⁺, Fe²⁺, or Zn²⁺.',
    level: 'O',
    starterPrompt: 'Describe tests, observations to record, and how you conclude…',
    modelAnswerPoints: [
      'Add NaOH dropwise then in excess; record ppt colour and solubility',
      'Separately add aq. NH₃ dropwise then in excess',
      'Cu²⁺: blue ppt; dissolves in excess NH₃ → deep blue',
      'Fe²⁺: green ppt; insoluble in excess',
      'Zn²⁺: white ppt; soluble in excess NaOH and excess NH₃',
      'Record colour and whether the ppt dissolves in excess',
    ],
  },
]
