import { getMechanism } from '../data/mechanisms'

type Props = {
  reactionType: string | null
  mechanismNote?: string | null
}

export function MechanismView({ reactionType, mechanismNote }: Props) {
  if (!reactionType) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-xl border border-dashed border-[var(--glass-edge)] bg-white/50 px-4 py-3 text-left text-xs text-[var(--ink-muted)]">
        Mechanism view on — apply a correct reagent to see exam-style curly-arrow notes (including
        free-radical stages and SN1/SN2 attack faces).
      </div>
    )
  }

  const m = getMechanism(reactionType)

  return (
    <div className="mx-auto w-full max-w-2xl rounded-xl border border-[var(--accent)]/25 bg-white/90 px-4 py-3 text-left shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
            Mechanism (exam style)
          </p>
          <h3 className="mt-0.5 text-sm font-semibold text-[var(--ink)]">{m.title}</h3>
        </div>
        <CurlyDiagram kind={m.diagram} />
      </div>

      <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[var(--ink-muted)]">
        {m.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>

      {m.examPanels && m.examPanels.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-[var(--glass-edge)] pt-3">
          {m.examPanels.map((p) => (
            <div key={p.heading} className="rounded-lg bg-[var(--bench)]/60 px-3 py-2">
              <p className="text-[11px] font-semibold text-[var(--accent)]">{p.heading}</p>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[var(--ink-muted)]">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      )}

      {m.diagram === 'sn2' && <SnFaceCompare />}
      {m.diagram === 'radical' && <RadicalStagesMini />}

      {mechanismNote && (
        <p className="mt-3 border-t border-[var(--glass-edge)] pt-2 text-xs text-[var(--ink)]">
          This step: {mechanismNote}
        </p>
      )}
    </div>
  )
}

function SnFaceCompare() {
  const ink = '#1a2332'
  const accent = '#0d7a6f'
  const warn = '#c45c26'
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      <div className="rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)]/40 p-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
          SN2 — backside only
        </p>
        <svg viewBox="0 0 160 70" className="mt-1 h-16 w-full" aria-hidden>
          <text x="4" y="38" fill={accent} fontSize="11" fontWeight="700">
            Nu⁻
          </text>
          <path
            d="M28 34 C42 12, 55 12, 70 34"
            fill="none"
            stroke={accent}
            strokeWidth="2"
            markerEnd="url(#arrA)"
          />
          <line x1="70" y1="34" x2="100" y2="34" stroke={ink} strokeWidth="2.5" />
          <text x="104" y="38" fill={ink} fontSize="12" fontWeight="700">
            X
          </text>
          <path
            d="M100 30 C112 14, 124 10, 140 8"
            fill="none"
            stroke={accent}
            strokeWidth="1.8"
            markerEnd="url(#arrA)"
          />
          <text x="4" y="62" fill={ink} fontSize="9">
            attack 180° from C–X → inversion
          </text>
          <defs>
            <marker id="arrA" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill={accent} />
            </marker>
          </defs>
        </svg>
      </div>
      <div className="rounded-lg border border-[var(--warn)]/30 bg-[var(--warn-soft)]/50 p-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--warn)]">
          SN1 — either face
        </p>
        <svg viewBox="0 0 160 70" className="mt-1 h-16 w-full" aria-hidden>
          <text x="8" y="18" fill={warn} fontSize="10" fontWeight="700">
            Nu⁻
          </text>
          <path d="M24 20 C40 28, 50 32, 70 36" fill="none" stroke={warn} strokeWidth="1.8" />
          <text x="8" y="62" fill={warn} fontSize="10" fontWeight="700">
            Nu⁻
          </text>
          <path d="M24 58 C40 50, 50 44, 70 40" fill="none" stroke={warn} strokeWidth="1.8" />
          <circle cx="88" cy="38" r="10" fill="none" stroke={ink} strokeWidth="2" />
          <text x="80" y="42" fill={ink} fontSize="11" fontWeight="700">
            C⁺
          </text>
          <text x="104" y="42" fill={ink} fontSize="9">
            planar → racemic
          </text>
        </svg>
      </div>
    </div>
  )
}

function RadicalStagesMini() {
  return (
    <div className="mt-3 rounded-lg border border-[#f59e0b]/40 bg-[#fffbeb] px-3 py-2 text-xs text-[var(--ink)]">
      <p className="font-semibold text-[#b45309]">Must draw in exam answers</p>
      <p className="mt-1 text-[var(--ink-muted)]">
        Initiation (UV) → Propagation ×2 → Termination. Use <em>fish-hook</em> arrows for single
        electrons. Don&apos;t forget HBr as a propagation co-product.
      </p>
    </div>
  )
}

function CurlyDiagram({
  kind,
}: {
  kind: ReturnType<typeof getMechanism>['diagram']
}) {
  const ink = '#1a2332'
  const accent = '#0d7a6f'

  return (
    <svg viewBox="0 0 120 64" className="h-14 w-28 shrink-0" aria-hidden>
      {kind === 'sn2' && (
        <>
          <text x="4" y="36" fill={accent} fontSize="11" fontWeight="700">
            Nu⁻
          </text>
          <path
            d="M28 32 C40 20, 48 20, 58 32"
            fill="none"
            stroke={accent}
            strokeWidth="1.8"
            markerEnd="url(#arrow)"
          />
          <line x1="58" y1="32" x2="78" y2="32" stroke={ink} strokeWidth="2.2" />
          <text x="80" y="36" fill={ink} fontSize="11" fontWeight="700">
            X
          </text>
          <path
            d="M78 28 C88 16, 96 16, 104 10"
            fill="none"
            stroke={accent}
            strokeWidth="1.8"
            markerEnd="url(#arrow)"
          />
        </>
      )}
      {kind === 'sn1' && (
        <>
          <circle cx="50" cy="32" r="12" fill="none" stroke={ink} strokeWidth="2" />
          <text x="42" y="36" fill={ink} fontSize="12" fontWeight="700">
            C⁺
          </text>
          <text x="70" y="20" fill={accent} fontSize="10">
            Nu
          </text>
          <text x="70" y="52" fill={accent} fontSize="10">
            Nu
          </text>
        </>
      )}
      {kind === 'e2' && (
        <>
          <text x="2" y="20" fill={accent} fontSize="10" fontWeight="700">
            B⁻
          </text>
          <path
            d="M18 22 C28 28, 34 34, 42 40"
            fill="none"
            stroke={accent}
            strokeWidth="1.8"
            markerEnd="url(#arrow)"
          />
          <line x1="42" y1="44" x2="70" y2="44" stroke={ink} strokeWidth="2" />
          <line x1="70" y1="44" x2="70" y2="22" stroke={ink} strokeWidth="2" />
          <text x="74" y="20" fill={ink} fontSize="11" fontWeight="700">
            X
          </text>
        </>
      )}
      {kind === 'addition' && (
        <>
          <line x1="20" y1="28" x2="55" y2="28" stroke={ink} strokeWidth="2.2" />
          <line x1="20" y1="36" x2="55" y2="36" stroke={ink} strokeWidth="2.2" />
          <path
            d="M38 24 C38 14, 50 10, 62 14"
            fill="none"
            stroke={accent}
            strokeWidth="1.8"
            markerEnd="url(#arrow)"
          />
          <text x="66" y="18" fill={accent} fontSize="10" fontWeight="700">
            E⁺
          </text>
        </>
      )}
      {kind === 'radical' && (
        <>
          <text x="8" y="24" fill={accent} fontSize="12" fontWeight="700">
            Br·
          </text>
          <path
            d="M30 22 C42 18, 50 28, 58 34"
            fill="none"
            stroke={accent}
            strokeWidth="1.8"
            markerEnd="url(#arrow)"
          />
          <line x1="58" y1="38" x2="88" y2="38" stroke={ink} strokeWidth="2.2" />
          <text x="90" y="28" fill="#f59e0b" fontSize="10" fontWeight="700">
            UV
          </text>
        </>
      )}
      {kind === 'carbonyl' && (
        <>
          <line x1="30" y1="40" x2="60" y2="40" stroke={ink} strokeWidth="2.2" />
          <line x1="60" y1="40" x2="78" y2="22" stroke={ink} strokeWidth="2.2" />
          <text x="82" y="28" fill={ink} fontSize="12" fontWeight="700">
            O
          </text>
          <path
            d="M20 48 C32 52, 48 52, 58 44"
            fill="none"
            stroke={accent}
            strokeWidth="1.8"
            markerEnd="url(#arrow)"
          />
          <text x="4" y="56" fill={accent} fontSize="10" fontWeight="700">
            H⁻
          </text>
        </>
      )}
      {kind === 'nitration' && (
        <>
          <polygon
            points="40,12 58,22 58,42 40,52 22,42 22,22"
            fill="none"
            stroke={ink}
            strokeWidth="1.8"
          />
          <text x="72" y="36" fill={accent} fontSize="11" fontWeight="700">
            NO₂⁺
          </text>
        </>
      )}
      {kind === 'acyl' && (
        <>
          <line x1="24" y1="38" x2="52" y2="38" stroke={ink} strokeWidth="2" />
          <line x1="52" y1="38" x2="68" y2="22" stroke={ink} strokeWidth="2" />
          <text x="70" y="22" fill={ink} fontSize="11" fontWeight="700">
            O
          </text>
          <line x1="52" y1="38" x2="70" y2="52" stroke={ink} strokeWidth="2" />
          <text x="72" y="56" fill={ink} fontSize="11" fontWeight="700">
            Cl
          </text>
        </>
      )}
      {kind === 'generic' && (
        <>
          <text x="20" y="30" fill={ink} fontSize="12" fontWeight="600">
            A
          </text>
          <path
            d="M36 26 C50 18, 70 18, 84 26"
            fill="none"
            stroke={accent}
            strokeWidth="1.8"
            markerEnd="url(#arrow)"
          />
          <text x="92" y="30" fill={ink} fontSize="12" fontWeight="600">
            B
          </text>
        </>
      )}
      <defs>
        <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={accent} />
        </marker>
      </defs>
    </svg>
  )
}
