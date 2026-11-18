import { ChalkboardShell } from '../lab/chalk'
import { syncHashFromUi } from '../routing/useHashRoutes'

const LAST_REVIEWED = '18 Nov 2026'

export function AboutPage() {
  return (
    <ChalkboardShell mood="general">
      <div className="mx-auto flex min-h-svh w-full max-w-2xl flex-col px-4 py-10 sm:py-14">
        <button
          type="button"
          onClick={() => {
            syncHashFromUi({ name: 'home' })
            window.location.hash = '#/'
          }}
          className="mb-8 min-h-11 self-start font-[family-name:var(--font-chalk)] text-base text-[var(--chalk-teal)]"
        >
          ← home
        </button>

        <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-teal)]">
          about
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-chalk)] text-4xl text-[var(--chalk-white)] sm:text-5xl">
          Chem Buddy / Chem Lab
        </h1>

        <section className="mt-8 space-y-3 font-[family-name:var(--font-ui)] text-sm leading-relaxed text-[var(--chalk-dim)]">
          <h2 className="font-[family-name:var(--font-chalk)] text-xl text-[var(--chalk-white)]">
            Who it’s for
          </h2>
          <p>
            Singapore students practising chemistry for <strong className="text-[var(--chalk-white)]">N-Level</strong> and{' '}
            <strong className="text-[var(--chalk-white)]">O-Level</strong> (including practical skills), and{' '}
            <strong className="text-[var(--chalk-white)]">A-Level H2 Chemistry (9729)</strong> organic pathways and
            lab skills.
          </p>
        </section>

        <section className="mt-8 space-y-3 font-[family-name:var(--font-ui)] text-sm leading-relaxed text-[var(--chalk-dim)]">
          <h2 className="font-[family-name:var(--font-chalk)] text-xl text-[var(--chalk-white)]">
            Syllabus scope
          </h2>
          <p>
            <strong className="text-[var(--chalk-white)]">Synthesis Route</strong> covers exam-style organic
            conversions (functional groups, reagents, and conditions).{' '}
            <strong className="text-[var(--chalk-white)]">Virtual Lab</strong> covers apparatus, titration,
            qualitative analysis, gas tests, and planning — filterable by O / A / Both.
          </p>
          <p>
            Content is tagged <code className="text-[var(--chalk-coral)]">O</code>,{' '}
            <code className="text-[var(--chalk-coral)]">A</code>, or{' '}
            <code className="text-[var(--chalk-coral)]">both</code>. N-Level practice uses the O-oriented set.
          </p>
        </section>

        <section className="mt-8 space-y-3 font-[family-name:var(--font-ui)] text-sm leading-relaxed text-[var(--chalk-dim)]">
          <h2 className="font-[family-name:var(--font-chalk)] text-xl text-[var(--chalk-white)]">
            AI tips
          </h2>
          <p>
            Optional coaching tips may come from a live model (<code className="text-[var(--chalk-coral)]">/api/tutor/*</code>)
            when configured. If AI is off or unavailable, the app falls back to rule-based tips. Tips are{' '}
            <strong className="text-[var(--chalk-white)]">assistive explanations</strong>, not mark schemes — always
            check against your syllabus and teacher guidance.
          </p>
        </section>

        <section className="mt-8 rounded-lg border border-[var(--chalk-dim)]/40 px-4 py-3 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-dim)]">
          <p>
            <strong className="text-[var(--chalk-white)]">Unofficial learning aid</strong> — not affiliated with SEAB
            or Cambridge Assessment. Syllabus codes (e.g. 6092, 9729) are referenced for student orientation only.
          </p>
          <p className="mt-2 text-xs">Last reviewed: {LAST_REVIEWED}</p>
        </section>
      </div>
    </ChalkboardShell>
  )
}
