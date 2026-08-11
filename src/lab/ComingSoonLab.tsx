import { LAB_MODULES, useLabStore } from './labStore'
import { ChalkboardShell, StickyNote } from './chalk'

export function ComingSoonLab() {
  const stubModuleId = useLabStore((s) => s.stubModuleId)
  const backToLabMenu = useLabStore((s) => s.backToLabMenu)
  const mod = LAB_MODULES.find((m) => m.id === stubModuleId)

  return (
    <ChalkboardShell>
      <div className="mx-auto flex min-h-svh max-w-lg flex-col items-center justify-center gap-5 px-4 text-center">
        <StickyNote rotate={-2}>this station opens soon</StickyNote>
        <h1 className="font-[family-name:var(--font-chalk)] text-3xl text-[var(--chalk-white)]">
          {(mod?.title ?? 'Coming soon').toLowerCase()}
        </h1>
        <p className="font-[family-name:var(--font-ui)] text-[var(--chalk-dim)]">
          {mod?.blurb ??
            'Hang tight — more practical stations are on the way. Try another bench from the lab menu.'}
        </p>
        <button type="button" onClick={backToLabMenu} className="chalk-btn-check">
          back to lab menu
        </button>
      </div>
    </ChalkboardShell>
  )
}
