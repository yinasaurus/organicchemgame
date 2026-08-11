import type { ReactNode } from 'react'
import { AmbientScribbles, type ScribbleMood } from './AmbientScribbles'

type Props = {
  children: ReactNode
  mood?: ScribbleMood
  className?: string
}

/** Full-viewport chalkboard frame + ambient scribbles */
export function ChalkboardShell({ children, mood = 'general', className = '' }: Props) {
  return (
    <div className={`chalk-theme relative ${className}`}>
      <AmbientScribbles mood={mood} />
      <div className="relative z-[2] min-h-svh">{children}</div>
    </div>
  )
}
