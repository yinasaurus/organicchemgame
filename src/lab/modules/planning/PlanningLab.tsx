import { useState } from 'react'
import { aiScorePlan, fetchAiStatus, getAiEnabled, type PlanAiResult } from '../../../tutor'
import { useProgress } from '../../../progress'
import { ChalkBench, StickyNote } from '../../chalk'
import { LabChrome } from '../../shared/LabChrome'
import { useLabStore } from '../../labStore'
import { PLAN_PROBLEMS, type PlanProblem } from './planData'

function ruleScorePlan(problem: PlanProblem, text: string): PlanAiResult {
  const lower = text.toLowerCase()
  const covered = problem.modelAnswerPoints.filter((p) => {
    const keys = p
      .toLowerCase()
      .split(/[^a-z0-9⁺⁻₂₃₄]+/)
      .filter((w) => w.length > 4)
      .slice(0, 4)
    return keys.some((k) => lower.includes(k))
  })
  const missing = problem.modelAnswerPoints.filter((p) => !covered.includes(p))
  const score = Math.round((covered.length / problem.modelAnswerPoints.length) * 100)
  const band =
    score >= 85 ? 'excellent' : score >= 65 ? 'secure' : score >= 40 ? 'developing' : 'weak'

  return {
    score,
    band,
    covered,
    missing,
    feedback:
      score >= 65
        ? 'Solid planning outline. Add clear controls, excess reagent handling, and drying steps for fuller marks.'
        : 'Good start — a few key steps are still missing. Check the list below and rewrite more specifically.',
    improvedOutline: problem.modelAnswerPoints,
  }
}

export function PlanningLab() {
  const finishAttempt = useLabStore((s) => s.finishAttempt)
  const { level } = useProgress()
  const [problemId, setProblemId] = useState(PLAN_PROBLEMS[0]!.id)
  const problem = PLAN_PROBLEMS.find((p) => p.id === problemId) ?? PLAN_PROBLEMS[0]!
  const [plan, setPlan] = useState('')
  const [result, setResult] = useState<PlanAiResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [usedAi, setUsedAi] = useState(false)

  async function markPlan() {
    if (plan.trim().length < 40) {
      setResult({
        score: 0,
        band: 'weak',
        covered: [],
        missing: problem.modelAnswerPoints,
        feedback: 'Write a fuller method (at least a short paragraph / bullet list) before marking.',
        improvedOutline: problem.modelAnswerPoints,
      })
      return
    }

    setLoading(true)
    setResult(null)
    try {
      const status = await fetchAiStatus()
      if (getAiEnabled() && status.configured) {
        const ai = await aiScorePlan({
          level,
          problemTitle: problem.title,
          problemBrief: problem.brief,
          modelAnswerPoints: problem.modelAnswerPoints,
          studentPlan: plan,
        })
        setResult(ai)
        setUsedAi(true)
      } else {
        setResult(ruleScorePlan(problem, plan))
        setUsedAi(false)
      }
    } catch {
      setResult(ruleScorePlan(problem, plan))
      setUsedAi(false)
    } finally {
      setLoading(false)
    }
  }

  function submitToLog() {
    if (!result) return
    const ok = result.score >= 65
    finishAttempt({
      moduleId: 'planning',
      moduleTitle: 'Planning (P)',
      correct: ok,
      studentSummary: plan.slice(0, 280) + (plan.length > 280 ? '…' : ''),
      expectedSummary: problem.modelAnswerPoints.join(' · '),
      observations: [],
      details: [
        {
          label: 'Plan score',
          yours: `${result.score} (${result.band})`,
          expected: '≥65 secure',
          ok,
        },
        {
          label: 'Points covered',
          yours: `${result.covered.length}`,
          expected: `${problem.modelAnswerPoints.length}`,
          ok: result.covered.length >= Math.ceil(problem.modelAnswerPoints.length * 0.6),
        },
      ],
      xpEarned: ok ? 45 : 12,
      tip: result.missing[0] ?? 'Include controls, excess reagent handling, and drying/finishing steps.',
    })
  }

  return (
    <LabChrome title="planning (P)" subtitle="write a method · get coach feedback" mood="organic">
      <div className="space-y-4">
        <ChalkBench
          sticky={
            <StickyNote rotate={-2}>
              {result
                ? usedAi
                  ? 'coach feedback ready'
                  : 'feedback ready'
                : 'outline your method clearly'}
            </StickyNote>
          }
        >
          <div className="relative z-[1] w-full max-w-2xl space-y-3 px-2">
            <label className="block font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
              problem
              <select
                value={problemId}
                onChange={(e) => {
                  setProblemId(e.target.value)
                  setResult(null)
                }}
                className="mt-1 w-full rounded-lg border border-[var(--chalk-dim)] bg-transparent px-3 py-2 text-sm text-[var(--chalk-white)]"
              >
                {PLAN_PROBLEMS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[var(--board-2)]">
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
            <p className="font-[family-name:var(--font-chalk)] text-[var(--chalk-teal)]">{problem.brief}</p>
          </div>
        </ChalkBench>

        <section className="chalk-panel p-4">
          <p className="font-[family-name:var(--font-chalk)] text-[13px] text-[var(--chalk-coral)]">
            your method
          </p>
          <textarea
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            rows={10}
            placeholder={problem.starterPrompt}
            className="mt-2 w-full rounded-lg border border-[var(--chalk-dim)] bg-transparent px-3 py-2 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-white)] outline-none focus:border-[var(--chalk-teal)]"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => void markPlan()} className="chalk-btn-check" disabled={loading}>
              {loading ? 'marking…' : 'mark my plan'}
            </button>
          </div>
        </section>

        {result && (
          <section className="chalk-dashed p-4">
            <p className="font-[family-name:var(--font-chalk)] text-sm text-[var(--chalk-amber)]">
              score {result.score} · {result.band}
            </p>
            <p className="mt-2 font-[family-name:var(--font-ui)] text-sm text-[var(--chalk-white)]">
              {result.feedback}
            </p>
            {result.missing.length > 0 && (
              <div className="mt-3">
                <p className="font-[family-name:var(--font-chalk)] text-xs text-[var(--chalk-coral)]">
                  still to include
                </p>
                <ul className="mt-1 list-disc space-y-1 pl-5 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
                  {result.missing.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-3">
              <p className="font-[family-name:var(--font-chalk)] text-xs text-[var(--chalk-teal)]">
                strong outline
              </p>
              <ol className="mt-1 list-decimal space-y-1 pl-5 font-[family-name:var(--font-ui)] text-xs text-[var(--chalk-dim)]">
                {result.improvedOutline.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            <button type="button" onClick={submitToLog} className="chalk-btn-check mt-4">
              save & continue
            </button>
          </section>
        )}
      </div>
    </LabChrome>
  )
}
