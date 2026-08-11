import type { VercelRequest, VercelResponse } from '@vercel/node'

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

export function readJsonBody<T>(req: VercelRequest): T {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as T
    } catch {
      return {} as T
    }
  }
  return (req.body ?? {}) as T
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim())
}

export async function chatJson<T>(opts: {
  system: string
  user: string
  temperature?: number
}): Promise<T> {
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured')
  }

  const base = (process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/$/, '')
  const model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini'

  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: opts.temperature ?? 0.4,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: opts.system },
        { role: 'user', content: opts.user },
      ] satisfies ChatMessage[],
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`LLM error ${res.status}: ${text.slice(0, 300)}`)
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('Empty LLM response')
  return JSON.parse(content) as T
}

export function methodGuard(req: VercelRequest, res: VercelResponse, method = 'POST'): boolean {
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return false
  }
  if (req.method !== method) {
    res.status(405).json({ error: 'Method not allowed' })
    return false
  }
  return true
}

export function handleError(res: VercelResponse, err: unknown) {
  const message = err instanceof Error ? err.message : 'Unknown error'
  const status = message.includes('not configured') ? 503 : 500
  res.status(status).json({ error: message, fallback: true })
}

/** Shared SEAB safety rules for every tutor prompt */
export const SEAB_SAFETY = `
You are a Singapore secondary/JC chemistry coach for N-Level, O-Level (6092), and A-Level H2 (9729).
Rules:
- NEVER invent reagents, observations, or mark-scheme facts not supported by the provided expected answer / context.
- Be encouraging and non-punishing — chemistry anxiety is real.
- Keep language age-appropriate for the given level (N = simpler, A = more precise).
- Prefer SEAB-style observation phrasing (e.g. "white ppt, soluble in excess NaOH").
- Reply with valid JSON only matching the schema requested.
`.trim()
