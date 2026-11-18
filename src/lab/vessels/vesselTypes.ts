import type { ObservationEntry } from '../labStore'
import type { PrecipitateState } from '../shared/TestTube'

export type VesselId = string

export type VesselSpecies = {
  id: string
  label: string
  volumeMl: number
  color: string
}

export type VesselGas = {
  label: string
  bubbling: boolean
} | null

export type VesselState = {
  id: VesselId
  kind: 'flask' | 'tube'
  label: string
  /** Capacity used for fill fraction */
  capacityMl: number
  contents: VesselSpecies[]
  /** Blended liquid colour (CSS) — store drives gradual UI transitions */
  color: string
  temperatureC: number
  isSwirling: boolean
  /** 0–1; wave amplitude / orbit speed */
  swirlSpeed: number
  precipitate: PrecipitateState | null
  gas: VesselGas
}

export type VesselObservation = ObservationEntry

export const DROP_ML = 0.05

export function quantizeMl(n: number, step = DROP_ML): number {
  return Math.round(n / step) * step
}

export function totalVolumeMl(contents: VesselSpecies[]): number {
  return contents.reduce((s, c) => s + c.volumeMl, 0)
}

export function blendColors(contents: VesselSpecies[], fallback: string): string {
  if (contents.length === 0) return fallback
  if (contents.length === 1) return contents[0]!.color
  // Prefer last-added species for indicator-style changes
  return contents[contents.length - 1]!.color
}
