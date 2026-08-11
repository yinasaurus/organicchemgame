import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  SEAB_SAFETY,
  chatJson,
  handleError,
  isAiConfigured,
  methodGuard,
  readJsonBody,
} from '../_lib/llm'

type Body = {
  level?: string | null
  moduleId?: string
  moduleTitle?: string
  correct?: boolean
  studentSummary?: string
  expectedSummary?: string
  tip?: string
  details?: Array<{ label: string; yours: string; expected: string; ok?: boolean }>
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!methodGuard(req, res)) return
  if (!isAiConfigured()) {
    res.status(503).json({ error: 'AI not configured', fallback: true })
    return
  }

  try {
    const body = readJsonBody<Body>(req)
    const wrong = (body.details ?? []).filter((d) => d.ok === false)

    const data = await chatJson<{ sticky: string; coachNote: string; drill: string }>({
      system: `${SEAB_SAFETY}
Return JSON: { "sticky": string (<=70 chars), "coachNote": string (2-4 sentences), "drill": string (one concrete next action) }`,
      user: JSON.stringify({
        level: body.level ?? 'O',
        moduleId: body.moduleId,
        moduleTitle: body.moduleTitle,
        correct: body.correct,
        studentSummary: body.studentSummary,
        expectedSummary: body.expectedSummary,
        tip: body.tip,
        wrongChecks: wrong,
        instruction:
          'Explain using ONLY expectedSummary/tip/wrongChecks. If correct, congratulate briefly and suggest a stretch drill.',
      }),
    })

    res.status(200).json(data)
  } catch (err) {
    handleError(res, err)
  }
}

