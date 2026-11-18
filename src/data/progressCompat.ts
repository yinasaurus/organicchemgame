/**
 * Puzzle / reaction ids that used to exist in shipped builds but were
 * removed or renamed. Saved localStorage progress may still reference them.
 */
export const REMOVED_PUZZLE_IDS: string[] = [
  'legacy-puzzle-that-was-deleted',
]

/**
 * Simulated legacy progress keys (as would appear in localStorage).
 * CI fails if any of these are missing from the live puzzle/reaction sets
 * without an explicit remap entry.
 */
export const SAMPLE_SAVED_PROGRESS: {
  puzzleIds: string[]
  reactionIds: string[]
} = {
  puzzleIds: [
    'reverse-ester-hydrolysis',
    'bromoethane-nitrile',
    'bromoethane-acid-via-nitrile',
  ],
  reactionIds: ['bromoethane-nitrile', 'nitrile-acid', 'ethanoic-ester'],
}

/** Optional remaps: oldId → newId (progress migrator can use this later) */
export const PUZZLE_ID_REMAP: Record<string, string> = {
  'legacy-puzzle-that-was-deleted': 'ethanol-to-acid',
}
