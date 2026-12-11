import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { AiInsightsPanel } from '../AiInsightsPanel';

export function ExplainableAiPage() {
  const [aiInsights, setAiInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await dashboardClient.getAiInsights();
        if (active) setAiInsights(res);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load AI insights.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Explainable AI Risk Assessment
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Transparent factor attributions, plain-language explanations, and clear model limitations.
        </p>
      </div>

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
        <AiInsightsPanel aiInsights={aiInsights} showAll />
      )}
    </div>
  );
}
