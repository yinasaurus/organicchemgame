import { ObservationLog } from '../shared/ObservationLog'
import { useVesselStore } from './vesselStore'

type Props = {
  title?: string
  /** Also show module-local observations (merged, vessel first) */
  extraEntries?: Array<{ id: string; action: string; observation: string }>
  emptyHint?: string
}

/** Observation log bound to vessel store + aria-live announcements */
export function VesselObservationLog({
  title = 'observations',
  extraEntries = [],
  emptyHint,
}: Props) {
  const vesselObs = useVesselStore((s) => s.observations)
  const live = useVesselStore((s) => s.liveAnnouncement)
  const entries = [...vesselObs, ...extraEntries]

  return (
    <div>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {live}
      </div>
      <ObservationLog entries={entries} title={title} emptyHint={emptyHint} />
    </div>
  )
}
