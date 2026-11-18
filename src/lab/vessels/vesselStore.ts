import { create } from 'zustand'
import type { ObservationEntry } from '../labStore'
import type { PrecipitateState } from '../shared/TestTube'
import {
  DROP_ML,
  blendColors,
  quantizeMl,
  totalVolumeMl,
  type VesselGas,
  type VesselId,
  type VesselSpecies,
  type VesselState,
} from './vesselTypes'

type VesselMap = Record<VesselId, VesselState>

interface VesselStore {
  vessels: VesselMap
  observations: ObservationEntry[]
  liveAnnouncement: string

  ensureVessel: (partial: Omit<VesselState, 'contents' | 'color' | 'isSwirling' | 'swirlSpeed' | 'precipitate' | 'gas' | 'temperatureC'> & {
    contents?: VesselSpecies[]
    color?: string
    temperatureC?: number
  }) => void
  resetVessel: (id: VesselId, seed?: Partial<VesselState>) => void
  removeVessel: (id: VesselId) => void

  setSwirling: (id: VesselId, swirling: boolean, speed?: number) => void
  toggleSwirl: (id: VesselId) => void

  /** Add quantized volume of a species (default 1 drop = 0.05 mL) */
  addVolume: (
    id: VesselId,
    species: Omit<VesselSpecies, 'volumeMl'> & { volumeMl?: number },
    opts?: { log?: boolean; action?: string; observation?: string },
  ) => number

  setColor: (id: VesselId, color: string) => void
  setPrecipitate: (id: VesselId, ppt: PrecipitateState | null) => void
  setGas: (id: VesselId, gas: VesselGas) => void
  setTemperature: (id: VesselId, temperatureC: number) => void
  replaceContents: (id: VesselId, contents: VesselSpecies[], color?: string) => void

  appendObservation: (action: string, observation: string) => void
  clearObservations: () => void
  setLiveAnnouncement: (msg: string) => void
}

let obsN = 0

function pushObs(list: ObservationEntry[], action: string, observation: string): ObservationEntry[] {
  obsN += 1
  return [...list, { id: `ves-${obsN}`, action, observation, at: Date.now() }]
}

function defaultVessel(
  partial: Parameters<VesselStore['ensureVessel']>[0],
): VesselState {
  const contents = partial.contents ?? []
  return {
    id: partial.id,
    kind: partial.kind,
    label: partial.label,
    capacityMl: partial.capacityMl,
    contents,
    color: partial.color ?? blendColors(contents, 'rgba(200, 230, 245, 0.45)'),
    temperatureC: partial.temperatureC ?? 25,
    isSwirling: false,
    swirlSpeed: 0,
    precipitate: null,
    gas: null,
  }
}

export const useVesselStore = create<VesselStore>((set, get) => ({
  vessels: {},
  observations: [],
  liveAnnouncement: '',

  ensureVessel: (partial) => {
    if (get().vessels[partial.id]) return
    set((s) => ({
      vessels: { ...s.vessels, [partial.id]: defaultVessel(partial) },
    }))
  },

  resetVessel: (id, seed) => {
    const cur = get().vessels[id]
    if (!cur && !seed) return
    const base = cur ?? defaultVessel({
      id,
      kind: seed?.kind ?? 'flask',
      label: seed?.label ?? id,
      capacityMl: seed?.capacityMl ?? 100,
    })
    set((s) => ({
      vessels: {
        ...s.vessels,
        [id]: {
          ...base,
          ...seed,
          id,
          isSwirling: false,
          swirlSpeed: 0,
          contents: seed?.contents ?? [],
          color: seed?.color ?? blendColors(seed?.contents ?? [], 'rgba(200, 230, 245, 0.45)'),
          precipitate: seed?.precipitate ?? null,
          gas: seed?.gas ?? null,
          temperatureC: seed?.temperatureC ?? 25,
        },
      },
    }))
  },

  removeVessel: (id) => {
    set((s) => {
      const next = { ...s.vessels }
      delete next[id]
      return { vessels: next }
    })
  },

  setSwirling: (id, swirling, speed = swirling ? 0.65 : 0) => {
    const v = get().vessels[id]
    if (!v) return
    set((s) => ({
      vessels: {
        ...s.vessels,
        [id]: {
          ...v,
          isSwirling: swirling,
          swirlSpeed: swirling ? Math.min(1, Math.max(0.15, speed)) : 0,
        },
      },
    }))
  },

  toggleSwirl: (id) => {
    const v = get().vessels[id]
    if (!v) return
    get().setSwirling(id, !v.isSwirling, 0.7)
    if (!v.isSwirling) {
      get().appendObservation('Swirled vessel', `Swirled the ${v.label.toLowerCase()}.`)
    }
  },

  addVolume: (id, species, opts) => {
    const v = get().vessels[id]
    if (!v) return 0
    const add = quantizeMl(species.volumeMl ?? DROP_ML)
    if (add <= 0) return 0

    const existing = v.contents.find((c) => c.id === species.id)
    let contents: VesselSpecies[]
    if (existing) {
      contents = v.contents.map((c) =>
        c.id === species.id ? { ...c, volumeMl: quantizeMl(c.volumeMl + add), color: species.color } : c,
      )
    } else {
      contents = [...v.contents, { id: species.id, label: species.label, volumeMl: add, color: species.color }]
    }

    const total = totalVolumeMl(contents)
    const capped =
      total > v.capacityMl
        ? contents.map((c) => ({
            ...c,
            volumeMl: quantizeMl((c.volumeMl / total) * v.capacityMl),
          }))
        : contents

    const color = blendColors(capped, species.color)
    const added = existing
      ? quantizeMl((capped.find((c) => c.id === species.id)?.volumeMl ?? 0) - existing.volumeMl)
      : add

    set((s) => ({
      vessels: {
        ...s.vessels,
        [id]: { ...v, contents: capped, color },
      },
    }))

    if (opts?.log !== false) {
      const action = opts?.action ?? `Added ${added.toFixed(2)} mL ${species.label}`
      const observation =
        opts?.observation ??
        `Volume in ${v.label.toLowerCase()} now ${totalVolumeMl(capped).toFixed(2)} mL.`
      get().appendObservation(action, observation)
    }

    return added
  },

  setColor: (id, color) => {
    const v = get().vessels[id]
    if (!v) return
    set((s) => ({ vessels: { ...s.vessels, [id]: { ...v, color } } }))
  },

  setPrecipitate: (id, ppt) => {
    const v = get().vessels[id]
    if (!v) return
    set((s) => ({ vessels: { ...s.vessels, [id]: { ...v, precipitate: ppt } } }))
  },

  setGas: (id, gas) => {
    const v = get().vessels[id]
    if (!v) return
    set((s) => ({ vessels: { ...s.vessels, [id]: { ...v, gas } } }))
  },

  setTemperature: (id, temperatureC) => {
    const v = get().vessels[id]
    if (!v) return
    set((s) => ({ vessels: { ...s.vessels, [id]: { ...v, temperatureC } } }))
  },

  replaceContents: (id, contents, color) => {
    const v = get().vessels[id]
    if (!v) return
    set((s) => ({
      vessels: {
        ...s.vessels,
        [id]: {
          ...v,
          contents,
          color: color ?? blendColors(contents, v.color),
        },
      },
    }))
  },

  appendObservation: (action, observation) => {
    set((s) => ({
      observations: pushObs(s.observations, action, observation),
      liveAnnouncement: `${action}. ${observation}`,
    }))
  },

  clearObservations: () => set({ observations: [], liveAnnouncement: '' }),

  setLiveAnnouncement: (liveAnnouncement) => set({ liveAnnouncement }),
}))

export function getVessel(id: VesselId): VesselState | undefined {
  return useVesselStore.getState().vessels[id]
}
