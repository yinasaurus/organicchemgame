import { useEffect, useState } from 'react'
import { useLabStore } from '../lab/labStore'
import { useGameStore } from '../state/gameStore'
import { parseHash, writeHash, type HashRoute } from './hashRoutes'

export function useHashRoutes() {
  const [route, setRoute] = useState<HashRoute>(() =>
    typeof window !== 'undefined' ? parseHash() : { name: 'home' },
  )

  useEffect(() => {
    function apply(fromHash: HashRoute) {
      setRoute(fromHash)
      const lab = useLabStore.getState()
      const game = useGameStore.getState()

      switch (fromHash.name) {
        case 'home':
        case 'about':
          if (lab.track !== 'home') lab.goHome()
          break
        case 'organic':
          lab.setTrack('organic')
          if (game.screen === 'play' || game.screen === 'summary') {
            game.leavePuzzle()
          }
          break
        case 'organicPuzzle':
          lab.setTrack('organic')
          game.startPuzzle(fromHash.puzzleId)
          break
        case 'lab':
          lab.setTrack('lab')
          break
      }
    }

    apply(parseHash())

    function onHash() {
      apply(parseHash())
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return route
}

/** Keep hash in sync when UI navigates (avoid feedback loops via replace). */
export function syncHashFromUi(route: HashRoute) {
  writeHash(route, true)
}
