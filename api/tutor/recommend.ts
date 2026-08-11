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
  playable?: Array<{ id: string; title: string; attempts: number; correct: number }>
  recentMistakes?: Array<{ moduleId: string; questionId: string; correctAnswer: string }>
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!methodGuard(req, res)) return
  if (!isAiConfigured()) {
    res.status(503).json({ error: 'AI not configured', fallback: true })
    return
  }

  try {
    const body = readJsonBody<Body>(req)
    const ids = (body.playable ?? []).map((p) => p.id)

    const data = await chatJson<{ moduleId: string; reason: string }>({
      system: `${SEAB_SAFETY}
Return JSON: { "moduleId": string, "reason": string }
moduleId MUST be one of the provided playable ids.`,
      user: JSON.stringify({
        level: body.level ?? 'O',
        playable: body.playable,
        recentMistakes: body.recentMistakes?.slice(0, 8),
        allowedIds: ids,
        instruction:
          'Pick the single best next practice station. Prefer low accuracy / never tried / recent mistakes. Keep reason under 18 words, friendly chalk-lab tone.',
      }),
    })

    if (!ids.includes(data.moduleId) && ids[0]) {
      data.moduleId = ids[0]
      data.reason = data.reason || 'start here for your level'
    }

    res.status(200).json(data)
  } catch (err) {
    handleError(res, err)
  }
}

