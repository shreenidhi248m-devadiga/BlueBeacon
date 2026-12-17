import { useCallback, useEffect, useState } from 'react';
import { BrainCircuit, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { AiInsightsPanel } from '../AiInsightsPanel';

export function ExplainableAiPage() {
  const [aiInsights, setAiInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadInsights = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await dashboardClient.getAiInsights();
      setAiInsights(res);
    } catch (err) {
      setError(err.message || 'Unable to load AI insights.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadInsights(false);
  }, [loadInsights]);

  const assessmentCount = aiInsights?.assessments?.length ?? 0;

  return (
    <div className="space-y-5">
      {/* Maritime AI Intelligence Hero Header */}
      <section
        aria-label="Explainable AI Risk Assessment header"
        className="relative overflow-hidden rounded-2xl border border-[#0D3B6E]/60 bg-gradient-to-br from-[#051833] via-[#092C5C] to-[#0369A1] p-6 text-white shadow-lg shadow-sky-950/15"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none absolute -top-14 -right-10 h-60 w-60 text-cyan-300 opacity-[0.09]"
        >
          <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="120" cy="120" r="64" stroke="currentColor" strokeWidth="1" />
          <circle cx="120" cy="120" r="32" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
                <BrainCircuit className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>Explainable Maritime AI</span>
              </span>
              {assessmentCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-sky-100">
                  <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                  <span>{assessmentCount} Corridor Assessments</span>
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">
              Explainable AI{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Risk Assessment
              </span>
            </h1>
            <p className="text-sm text-sky-100/85">
              Transparent factor attributions, plain-language explanations, and clear model limitations.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadInsights(true)}
            disabled={refreshing}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 disabled:opacity-60 sm:self-center"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-cyan-300' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh Model</span>
          </button>
        </div>
      </section>

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" aria-hidden="true" />
          <span>Loading model explanations...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : (
        <AiInsightsPanel aiInsights={aiInsights} showAll hideHeader />
      )}
    </div>
  );
}
