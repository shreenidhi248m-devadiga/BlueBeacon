import { useState } from 'react';
import {
  BrainCircuit,
  Clock,
  AlertCircle,
  ShieldAlert,
  ChevronDown,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

function getScoreTheme(riskLevel = '') {
  const level = riskLevel.toLowerCase();
  if (level === 'critical' || level === 'high') {
    return {
      bar: 'from-rose-500 to-orange-500',
      pill: 'border-rose-200 bg-rose-50 text-rose-700',
      scoreText: 'text-rose-700',
    };
  }
  if (level === 'elevated' || level === 'watch') {
    return {
      bar: 'from-amber-500 to-orange-400',
      pill: 'border-amber-200 bg-amber-50 text-amber-800',
      scoreText: 'text-amber-700',
    };
  }
  return {
    bar: 'from-sky-500 to-cyan-400',
    pill: 'border-sky-200 bg-sky-50 text-sky-700',
    scoreText: 'text-sky-700',
  };
}

function AssessmentCard({ item, showAll }) {
  const [showLimitations, setShowLimitations] = useState(false);
  const [expandedSummary, setExpandedSummary] = useState(false);
  const theme = getScoreTheme(item.riskLevel);
  const factors = item.contributingFactors.slice(0, showAll ? 4 : 3);

  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm shadow-sky-950/[0.04] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300/80 hover:shadow-md">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#072B53] via-sky-500 to-cyan-400"
      />

      <div
        className={`pt-0.5 ${
          showAll ? 'flex flex-1 flex-col justify-between space-y-4' : 'grid grid-cols-1 gap-5 lg:grid-cols-12'
        }`}
      >
        {/* Header + Score + Summary */}
        <div className={showAll ? 'space-y-3' : 'flex flex-col justify-between space-y-3 lg:col-span-5'}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h4 className="truncate font-display text-base font-bold text-slate-900">
                {item.region}
              </h4>
              <p className="mt-0.5 text-xs text-slate-500">{item.timeHorizon}</p>
            </div>

            {/* Compact Score + Status Pill */}
            <div className="flex shrink-0 items-center gap-2">
              <div
                className={`flex items-baseline gap-0.5 rounded-xl border px-2.5 py-1 ${theme.pill}`}
              >
                <span className={`font-display text-lg leading-none font-bold ${theme.scoreText}`}>
                  {item.score}
                </span>
                <span className="font-mono text-[10px] opacity-70">/100</span>
              </div>
              <StatusBadge value={item.riskLevel} size="xs" />
            </div>
          </div>

          {/* Slim Score Progress Strip */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${theme.bar}`}
              style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
            />
          </div>

          {/* Concise Summary */}
          <div className="rounded-xl bg-slate-50/75 px-3.5 py-2.5">
            <p
              className={`text-[13px] leading-relaxed text-slate-600 ${
                expandedSummary ? '' : 'line-clamp-2'
              }`}
            >
              {item.plainLanguageExplanation}
            </p>
            <button
              type="button"
              onClick={() => setExpandedSummary((prev) => !prev)}
              className="mt-1 text-[11px] font-semibold text-sky-700 hover:text-sky-900"
            >
              {expandedSummary ? 'Show less' : 'Read full note'}
            </button>
          </div>
        </div>

        {/* Drivers + Compact Footer */}
        <div
          className={
            showAll
              ? 'space-y-3.5'
              : 'flex flex-col justify-between space-y-3.5 lg:col-span-7 lg:border-l lg:border-slate-100 lg:pl-5'
          }
        >
          <div className="space-y-2">
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Key Risk Drivers
            </p>

            <div className={`grid grid-cols-1 gap-2 ${showAll ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
              {factors.map((factor) => {
                const mitigates = factor.direction === 'mitigates';
                return (
                  <div
                    key={factor.factor}
                    className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 transition-colors hover:border-sky-200 hover:bg-sky-50/35"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        title={factor.factor}
                        className="truncate text-xs font-medium text-slate-700"
                      >
                        {factor.factor}
                      </span>
                      <span
                        className={`inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] font-semibold ${
                          mitigates ? 'text-emerald-700' : 'text-sky-700'
                        }`}
                      >
                        {mitigates ? (
                          <TrendingDown className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <TrendingUp className="h-3 w-3" aria-hidden="true" />
                        )}
                        {mitigates ? `-${factor.impactPct}%` : `+${factor.impactPct}%`}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200/75">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${
                          mitigates
                            ? 'from-emerald-500 to-teal-400'
                            : 'from-sky-600 to-cyan-400'
                        }`}
                        style={{ width: `${Math.min(100, factor.impactPct * 2)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-2.5 text-xs text-slate-500">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate">{item.dataFreshness}</span>
              </span>

              <button
                type="button"
                onClick={() => setShowLimitations((prev) => !prev)}
                aria-expanded={showLimitations}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
              >
                <AlertCircle className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span>Limitations ({item.limitations.length})</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-150 ${
                    showLimitations ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {showLimitations && (
              <ul className="mt-2.5 list-disc space-y-1 rounded-xl border border-slate-100 bg-slate-50/70 py-2 pr-3 pl-7 text-[11px] text-slate-500">
                {item.limitations.map((lim) => (
                  <li key={lim}>{lim}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function AiInsightsPanel({ aiInsights, showAll = false, hideHeader = false }) {
  if (!aiInsights || !aiInsights.assessments?.length) return null;

  const list = showAll ? aiInsights.assessments : [aiInsights.assessments[0]];

  return (
    <div className="space-y-3.5">
      {!hideHeader && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#072B53] to-[#0369A1] text-cyan-200 shadow-xs">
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
      )}

      {/* Explicit Decision-Support Disclaimer */}
      <div
        role="note"
        className="flex items-center gap-2.5 rounded-xl border border-amber-200/80 bg-gradient-to-r from-amber-50/85 to-white px-3.5 py-2 text-xs text-amber-950"
      >
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        <p className="leading-snug">{aiInsights.disclaimer}</p>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${showAll ? 'lg:grid-cols-2' : ''}`}>
        {list.map((item) => (
          <AssessmentCard key={item.id} item={item} showAll={showAll} />
        ))}
      </div>
    </div>
  );
}
