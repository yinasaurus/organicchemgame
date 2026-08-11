/**
 * Lightweight lab SFX via Web Audio (no asset files).
 * Safe to call from click/drag handlers — unlocks AudioContext on first use.
 */

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new AC()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  at = 0,
) {
  const c = getCtx()
  if (!c) return
  const t0 = c.currentTime + at
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, t0)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(g)
  g.connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.02)
}

function noiseBurst(duration: number, gainPeak: number, at = 0) {
  const c = getCtx()
  if (!c) return
  const t0 = c.currentTime + at
  const len = Math.floor(c.sampleRate * duration)
  const buffer = c.createBuffer(1, len, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len)
  }
  const src = c.createBufferSource()
  src.buffer = buffer
  const g = c.createGain()
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 900
  g.gain.setValueAtTime(gainPeak, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  src.connect(filter)
  filter.connect(g)
  g.connect(c.destination)
  src.start(t0)
  src.stop(t0 + duration)
}

export type LabSfx =
  | 'approach'
  | 'pop'
  | 'relight'
  | 'fizz'
  | 'soft'
  | 'bleach'
  | 'click'

export function playLabSound(kind: LabSfx) {
  try {
    switch (kind) {
      case 'approach':
        tone(220, 0.18, 'sine', 0.04)
        tone(280, 0.22, 'triangle', 0.03, 0.05)
        break
      case 'pop':
        noiseBurst(0.12, 0.35)
        tone(140, 0.08, 'square', 0.12)
        tone(90, 0.14, 'sine', 0.08, 0.02)
        break
      case 'relight':
        tone(520, 0.1, 'sawtooth', 0.05)
        tone(680, 0.18, 'triangle', 0.06, 0.05)
        noiseBurst(0.2, 0.12, 0.08)
        break
      case 'fizz':
        noiseBurst(0.35, 0.1)
        tone(340, 0.25, 'triangle', 0.03, 0.05)
        break
      case 'bleach':
        tone(400, 0.15, 'sine', 0.04)
        tone(280, 0.2, 'sine', 0.03, 0.1)
        break
      case 'soft':
        tone(360, 0.12, 'sine', 0.035)
        break
      case 'click':
        tone(800, 0.04, 'square', 0.03)
        break
    }
  } catch {
    /* ignore audio errors */
  }
}

export function playGasResultSound(animation: string | null, positive: boolean) {
  if (animation === 'pop') playLabSound('pop')
  else if (animation === 'relight') playLabSound('relight')
  else if (animation === 'cloudy' || animation === 'decolor') playLabSound('fizz')
  else if (animation === 'bleach' || animation === 'blue') playLabSound('bleach')
  else playLabSound(positive ? 'soft' : 'click')
}
