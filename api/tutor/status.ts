import type { VercelRequest, VercelResponse } from '@vercel/node'
import { isAiConfigured } from '../_lib/llm'

export default function handler(_req: VercelRequest, res: VercelResponse) {
  const configured = isAiConfigured()
  res.status(200).json({
    configured,
    model: configured ? (process.env.OPENAI_MODEL ?? 'gpt-4o-mini') : null,
    features: ['explain', 'recommend', 'observation', 'plan', 'organic-hint'],
  })
}

