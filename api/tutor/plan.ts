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
  problemTitle?: string
  problemBrief?: string
  modelAnswerPoints?: string[]
  studentPlan?: string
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
      score: number
      band: 'weak' | 'developing' | 'secure' | 'excellent'
      covered: string[]
      missing: string[]
      feedback: string
      improvedOutline: string[]
    }>({
      system: `${SEAB_SAFETY}
You mark a Planning (P) practical method against a provided model checklist.
Return JSON: {
  "score": number 0-100,
  "band": "weak"|"developing"|"secure"|"excellent",
  "covered": string[],
  "missing": string[],
  "feedback": string (3-5 sentences, encouraging),
  "improvedOutline": string[] (3-6 bullet steps — only from model answer science)
}
Score using modelAnswerPoints only. Do not invent new chemistry.`,
      user: JSON.stringify({
        level: body.level ?? 'A',
        problemTitle: body.problemTitle,
        problemBrief: body.problemBrief,
        modelAnswerPoints: body.modelAnswerPoints,
        studentPlan: body.studentPlan,
      }),
      temperature: 0.3,
    })

    res.status(200).json(data)
  } catch (err) {
    handleError(res, err)
  }
}

