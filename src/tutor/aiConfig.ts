const AI_ENABLED_KEY = 'chemlab_ai_enabled'

export function getAiEnabled(): boolean {
  try {
    const v = localStorage.getItem(AI_ENABLED_KEY)
    if (v === null) return true // default on — falls back if no key on server
    return v === '1' || v === 'true'
  } catch {
    return true
  }
}

export function setAiEnabled(on: boolean) {
  try {
    localStorage.setItem(AI_ENABLED_KEY, on ? '1' : '0')
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent('chemlab-ai-toggle', { detail: on }))
}
