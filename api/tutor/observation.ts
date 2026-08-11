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
  studentObservation?: string
  context?: string
  expectedStyleExample?: string
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!methodGuard(req, res)) return
  if (!isAiConfigured()) {
    res.status(503).json({ error: 'AI not configured', fallback: true })
    return
  }

  try {
    const body = readJsonBody<Body>(req)

    const data = await chatJson<{
      rewritten: string
      score: number
      tips: string[]
    }>({
      system: `${SEAB_SAFETY}
Return JSON: {
  "rewritten": string (SEAB-style observation),
  "score": number (0-100 how exam-ready their wording was),
  "tips": string[] (1-3 short tips)
}
Do not invent a chemical result — only improve phrasing of what they wrote, or gently ask for missing colour/solubility if unclear.`,
      user: JSON.stringify({
        level: body.level ?? 'O',
        studentObservation: body.studentObservation,
        context: body.context,
        expectedStyleExample:
          body.expectedStyleExample ?? 'white ppt, soluble in excess NaOH',
      }),
    })

    res.status(200).json(data)
  } catch (err) {
    handleError(res, err)
  }
}

