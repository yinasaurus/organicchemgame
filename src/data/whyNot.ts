/**
 * Optional authored "why this reagent fails" tips keyed by
 * `${compoundId}::${reagentCategory}` or `${compoundId}::${reagentLabel}`.
 * Empty until pedagogy content is filled; CI ensures keys resolve.
 */
export const whyNot: Record<string, string> = {
  // Example shape (commented — enable when authored):
  // 'ethane::nucleophile / base (aqueous)': 'Alkanes do not react with aqueous NaOH.',
}

export function parseWhyNotKey(key: string): { compoundId: string; reagentKey: string } {
  const idx = key.indexOf('::')
  if (idx < 0) return { compoundId: key, reagentKey: '' }
  return { compoundId: key.slice(0, idx), reagentKey: key.slice(idx + 2) }
}
