/**
 * Puzzle / reaction ids that used to exist in shipped builds but were
 * removed or renamed. Saved localStorage progress may still reference them.
 */
export const REMOVED_PUZZLE_IDS: string[] = [
  // Duplicate reverse-ester-hydrolysis was renamed (second copy)
  // Keep the string that no longer exists as a unique second id:
  // (first reverse-ester-hydrolysis still exists — see SAMPLE below)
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
    'legacy-puzzle-that-was-deleted',
    'bromoethane-acid-via-nitrile',
  ],
  reactionIds: [
    'bromoethane-nitrile',
    'nitrile-acid',
    'removed-reaction-id-example',
  ],
}

/** Optional remaps: oldId → newId (progress migrator can use this later) */
export const PUZZLE_ID_REMAP: Record<string, string> = {
  // e.g. 'old-bromoethane-to-ethanenitrile': 'bromoethane-nitrile',
}
