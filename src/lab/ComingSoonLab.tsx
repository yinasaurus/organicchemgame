import { LAB_MODULES, useLabStore } from './labStore'
import { ChalkboardShell, StickyNote } from './chalk'

export function ComingSoonLab() {
  const stubModuleId = useLabStore((s) => s.stubModuleId)
  const backToLabMenu = useLabStore((s) => s.backToLabMenu)
  const mod = LAB_MODULES.find((m) => m.id === stubModuleId)

  return (
    <ChalkboardShell>
      <div className="mx-auto flex min-h-svh max-w-lg flex-col items-center justify-center gap-5 px-4 text-center">
        <StickyNote rotate={-2}>still under construction on the chalkboard…</StickyNote>
        <h1 className="font-[family-name:var(--font-chalk)] text-3xl text-[var(--chalk-white)]">
          {(mod?.title ?? 'Coming soon').toLowerCase()}
        </h1>
        <p className="font-[family-name:var(--font-ui)] text-[var(--chalk-dim)]">
          {mod?.blurb ?? 'This practical module will unlock once the core lab patterns are solid.'}
        </p>
        <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-amber)]">
          playable now: apparatus · cations · titration · gases
        </p>
        <button type="button" onClick={backToLabMenu} className="chalk-btn-check">
          lab menu
        </button>
      </div>
    </ChalkboardShell>
  )
}
