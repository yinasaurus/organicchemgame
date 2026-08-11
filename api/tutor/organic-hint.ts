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
  startCompound?: string
  targetCompound?: string
  currentCompound?: string
  triedReagent?: string
  wrongMessage?: string
  topic?: string
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!methodGuard(req, res)) return
  if (!isAiConfigured()) {
    res.status(503).json({ error: 'AI not configured', fallback: true })
    return
  }

  try {
    const body = readJsonBody<Body>(req)

    const data = await chatJson<{ hint: string; concept: string }>({
      system: `${SEAB_SAFETY}
Organic synthesis coach. Return JSON: { "hint": string, "concept": string }
Hint: one nudge toward a useful next idea WITHOUT naming the exact reagent if possible.
Concept: name the functional-group idea (e.g. "aqueous vs ethanolic KOH").
Use wrongMessage as ground truth about why the attempt failed — do not contradict it.`,
      user: JSON.stringify(body),
    })

    res.status(200).json(data)
  } catch (err) {
    handleError(res, err)
  }
}

