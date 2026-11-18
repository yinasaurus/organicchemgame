import type { Puzzle } from '../data/types'

const REPO = 'yinasaurus/organicchemgame'

export function buildReportErrorUrl(puzzle: Puzzle, extras?: { currentCompoundId?: string | null }) {
  const title = encodeURIComponent(`[puzzle] ${puzzle.id}: error report`)
  const body = encodeURIComponent(
    [
      '## Puzzle',
      `- **id:** \`${puzzle.id}\``,
      `- **title:** ${puzzle.title}`,
      `- **level:** ${puzzle.level}`,
      `- **topic:** ${puzzle.topic}`,
      `- **start:** \`${puzzle.startId}\``,
      `- **target:** \`${puzzle.targetId}\``,
      extras?.currentCompoundId ? `- **current compound:** \`${extras.currentCompoundId}\`` : null,
      `- **page:** ${typeof window !== 'undefined' ? window.location.href : ''}`,
      '',
      '## What I saw',
      '<!-- Describe the wrong product, missing reaction, confusing feedback, etc. -->',
      '',
      '## Expected',
      '<!-- Optional: what you think should happen -->',
      '',
    ]
      .filter(Boolean)
      .join('\n'),
  )
  return `https://github.com/${REPO}/issues/new?title=${title}&body=${body}`
}
