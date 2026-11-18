import { AboutPage } from './components/AboutPage'
import { GameBoard } from './components/GameBoard'
import { HowToPlay } from './components/HowToPlay'
import { PuzzleSelect } from './components/PuzzleSelect'
import { RouteSummary } from './components/RouteSummary'
import { TopicSelect } from './components/TopicSelect'
import { HomeHub } from './home/HomeHub'
import { ComingSoonLab } from './lab/ComingSoonLab'
import { LabMenu } from './lab/LabMenu'
import { LevelSelect } from './lab/LevelSelect'
import { ApparatusLab } from './lab/modules/apparatus/ApparatusLab'
import { GasTestsLab } from './lab/modules/gases/GasTestsLab'
import { QualitativeLab } from './lab/modules/qa/QualitativeLab'
import { PlanningLab } from './lab/modules/planning/PlanningLab'
import { TitrationLab } from './lab/modules/titration/TitrationLab'
import { RandomTestLab } from './lab/challenge/RandomTestLab'
import { ResultsScreen } from './lab/shared/ResultsScreen'
import { PLAYABLE_MODULES, useLabStore, type LabModuleId } from './lab/labStore'
import { useProgress } from './progress'
import { syncHashFromUi, useHashRoutes } from './routing/useHashRoutes'
import { useGameStore } from './state/gameStore'

function OrganicApp() {
  const screen = useGameStore((s) => s.screen)
  const goHome = useLabStore((s) => s.goHome)

  let body = <TopicSelect />
  switch (screen) {
    case 'topics':
      body = <TopicSelect />
      break
    case 'puzzleSelect':
      body = <PuzzleSelect />
      break
    case 'play':
      body = <GameBoard />
      break
    case 'summary':
      body = <RouteSummary />
      break
  }

  return (
    <div className="min-h-svh bg-[#f0f4f2]">
      <div className="border-b border-[var(--glass-edge)] bg-white/90 px-4 py-2">
        <button
          type="button"
          onClick={() => {
            useGameStore.getState().resetToTopics()
            goHome()
            syncHashFromUi({ name: 'home' })
          }}
          className="min-h-11 text-sm font-semibold text-[var(--accent)]"
        >
          ← Chem Buddy home
        </button>
      </div>
      {body}
      <HowToPlay />
    </div>
  )
}

function LabApp() {
  const labScreen = useLabStore((s) => s.labScreen)
  const { examLevel } = useProgress()

  if (labScreen === 'level-select' || (labScreen === 'menu' && !examLevel)) return <LevelSelect />
  if (labScreen === 'menu') return <LabMenu />
  if (labScreen === 'challenge') return <RandomTestLab />
  if (labScreen === 'results') return <ResultsScreen />
  if (labScreen === 'apparatus') return <ApparatusLab />
  if (labScreen === 'cations') return <QualitativeLab />
  if (labScreen === 'titration') return <TitrationLab />
  if (labScreen === 'gases') return <GasTestsLab />
  if (labScreen === 'planning') return <PlanningLab />
  if (!PLAYABLE_MODULES.includes(labScreen as LabModuleId)) return <ComingSoonLab />
  return <LabMenu />
}

export default function App() {
  const route = useHashRoutes()
  const track = useLabStore((s) => s.track)

  if (route.name === 'about') return <AboutPage />
  if (track === 'home') return <HomeHub />
  if (track === 'organic') return <OrganicApp />
  return <LabApp />
}
