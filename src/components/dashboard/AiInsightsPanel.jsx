import { BrainCircuit, Clock, AlertCircle, ShieldAlert } from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

export function AiInsightsPanel({ aiInsights, showAll = false }) {
  if (!aiInsights || !aiInsights.assessments?.length) return null;

  const list = showAll ? aiInsights.assessments : [aiInsights.assessments[0]];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#072B53] text-cyan-300">
            <BrainCircuit className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              AI Risk Insights
            </h3>
            <p className="text-xs text-slate-500">
              Explainable maritime decision-support preview (Simulated Demo Model)
            </p>
          </div>
        </div>

        <StatusBadge value="Demonstration" size="xs" />
      </div>

      {/* Explicit Decision-Support Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950"
      >
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p className="leading-relaxed">{aiInsights.disclaimer}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {list.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-semibold text-sky-700">{item.region}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{item.timeHorizon}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-700">
                    Score {item.score}/100
                  </span>
                  <StatusBadge value={item.riskLevel} size="xs" />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Plain-Language Explanation
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {item.plainLanguageExplanation}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Contributing Factors
                </p>
                <div className="space-y-2">
                  {item.contributingFactors.map((factor) => (
                    <div key={factor.factor} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{factor.factor}</span>
                        <span className="font-mono text-slate-500">
                          {factor.impactPct}% ({factor.direction === 'mitigates' ? 'reduces risk' : 'adds risk'})
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            factor.direction === 'mitigates' ? 'bg-emerald-500' : 'bg-sky-600'
                          }`}
                          style={{ width: `${Math.min(100, factor.impactPct * 2)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>{item.dataFreshness}</span>
              </div>
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 font-semibold text-slate-600">
                  <AlertCircle className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Model Limitations
                </p>
                <ul className="list-disc space-y-0.5 pl-5 text-[11px] text-slate-500">
                  {item.limitations.map((lim) => (
                    <li key={lim}>{lim}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
