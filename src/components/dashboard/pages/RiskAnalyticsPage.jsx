import { useCallback, useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Clock, ShieldCheck, Loader2, ShieldAlert } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatCard } from '../ui/StatCard';
import { DemoBanner } from '../ui/DemoBanner';
import { RiskChartsPanel } from '../RiskChartsPanel';

export function RiskAnalyticsPage({ user }) {
  const [range, setRange] = useState('7d');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const authorized = user.role === 'officer' || user.role === 'admin';

  const loadAnalytics = useCallback(async () => {
    if (!authorized) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await dashboardClient.getAnalytics(range);
      setAnalytics(res);
    } catch (err) {
      setError(err.message || 'Unable to load risk analytics.');
    } finally {
      setLoading(false);
    }
  }, [authorized, range]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (!authorized) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 text-amber-700" aria-hidden="true" />
          <div>
            <h1 className="font-display text-lg font-bold">
              Officer or Administrator Access Required
            </h1>
            <p className="mt-1 text-sm text-amber-900">
              Fleet-wide Regional Risk Analytics are enforced server-side for Rescue /
              Monitoring Officers and Administrators only.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Regional Risk Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Regional corridor risk distribution, historical SOS volumes, and fleet reporting uptime.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          {[
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: '90d', label: '90 Days' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                range === opt.id
                  ? 'bg-[#072B53] text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <DemoBanner />

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" aria-hidden="true" />
          <span>Loading analytics datasets...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Avg Risk Index"
              value={`${analytics?.summary?.avgRiskScore ?? 0}/100`}
              description="Composite corridor score"
              icon={BarChart3}
              indicatorTone="amber"
              isDemo
            />
            <StatCard
              title="Historical Alerts"
              value={analytics?.summary?.totalHistoricalAlerts ?? 0}
              description="Logged in selected window"
              icon={Clock}
              indicatorTone="sky"
              isDemo
            />
            <StatCard
              title="SLA Resolution"
              value={`${analytics?.summary?.resolvedWithinSlaPct ?? 0}%`}
              description="Acknowledged within target"
              icon={CheckCircle2}
              indicatorTone="emerald"
              isDemo
            />
            <StatCard
              title="Reporting Uptime"
              value={`${analytics?.summary?.avgReportingUptimePct ?? 0}%`}
              description="Active fleet heartbeat rate"
              icon={ShieldCheck}
              indicatorTone="cyan"
              isDemo
            />
          </div>

          <RiskChartsPanel analytics={analytics} />

          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="border-b border-slate-100 px-5 py-3.5">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Sector Breakdown ({analytics?.rangeLabel})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Maritime Sector</th>
                    <th className="px-5 py-3">Risk Score</th>
                    <th className="px-5 py-3">Historical Alerts</th>
                    <th className="px-5 py-3">Active Boats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(analytics?.regionalDistribution || []).map((row) => (
                    <tr key={row.region} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-semibold text-slate-900">{row.region}</td>
                      <td className="px-5 py-3 font-mono text-slate-700">{row.riskScore} / 100</td>
                      <td className="px-5 py-3 text-slate-700">{row.alerts}</td>
                      <td className="px-5 py-3 text-slate-700">{row.activeBoats}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
