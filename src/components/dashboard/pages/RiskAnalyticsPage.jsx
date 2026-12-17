import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Loader2,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatCard } from '../ui/StatCard';
import { DemoBanner } from '../ui/DemoBanner';
import { RiskChartsPanel } from '../RiskChartsPanel';

function getSectorBarColor(score = 0) {
  if (score >= 65) return 'from-rose-500 to-orange-500';
  if (score >= 45) return 'from-amber-500 to-orange-400';
  return 'from-sky-500 to-cyan-400';
}

export function RiskAnalyticsPage({ user }) {
  const [range, setRange] = useState('7d');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const authorized = user.role === 'officer' || user.role === 'admin';

  const loadAnalytics = useCallback(
    async (silent = false) => {
      if (!authorized) {
        setLoading(false);
        return;
      }
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const res = await dashboardClient.getAnalytics(range);
        setAnalytics(res);
      } catch (err) {
        setError(err.message || 'Unable to load risk analytics.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [authorized, range]
  );

  useEffect(() => {
    loadAnalytics(false);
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
    <div className="space-y-6">
      {/* Maritime Risk Analytics Hero Header */}
      <section
        aria-label="Regional Risk Analytics header"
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

        <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
              <BarChart3 className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span>Corridor Intelligence</span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">
              Regional Risk{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Analytics
              </span>
            </h1>
            <p className="text-sm text-sky-100/85">
              Regional corridor risk distribution, historical SOS volumes, and fleet reporting uptime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-xs">
              {[
                { id: '7d', label: '7 Days' },
                { id: '30d', label: '30 Days' },
                { id: '90d', label: '90 Days' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    range === opt.id
                      ? 'bg-white text-[#061A38] shadow-xs'
                      : 'text-sky-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => loadAnalytics(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-cyan-300' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </section>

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
              indicatorText="Composite"
              indicatorTone="amber"
              isDemo
            />
            <StatCard
              title="Historical Alerts"
              value={analytics?.summary?.totalHistoricalAlerts ?? 0}
              description="Logged in selected window"
              icon={Clock}
              indicatorText={range.toUpperCase()}
              indicatorTone="sky"
              isDemo
            />
            <StatCard
              title="SLA Resolution"
              value={`${analytics?.summary?.resolvedWithinSlaPct ?? 0}%`}
              description="Acknowledged within target"
              icon={CheckCircle2}
              indicatorText="On target"
              indicatorTone="emerald"
              isDemo
            />
            <StatCard
              title="Reporting Uptime"
              value={`${analytics?.summary?.avgReportingUptimePct ?? 0}%`}
              description="Active fleet heartbeat rate"
              icon={ShieldCheck}
              indicatorText="Healthy"
              indicatorTone="cyan"
              isDemo
            />
          </div>

          <RiskChartsPanel analytics={analytics} />

          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-sm shadow-sky-950/[0.04]">
            <div
              aria-hidden="true"
              className="h-1 w-full bg-gradient-to-r from-[#061A38] via-sky-500 to-cyan-400"
            />
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Sector Breakdown
                </h2>
                <p className="text-xs text-slate-500">{analytics?.rangeLabel}</p>
              </div>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600">
                {(analytics?.regionalDistribution || []).length} sectors
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/75 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Maritime Sector</th>
                    <th className="px-5 py-3">Risk Score</th>
                    <th className="px-5 py-3">Historical Alerts</th>
                    <th className="px-5 py-3">Active Boats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(analytics?.regionalDistribution || []).map((row) => (
                    <tr key={row.region} className="transition-colors hover:bg-sky-50/45">
                      <td className="px-5 py-3.5 font-semibold text-slate-900">{row.region}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${getSectorBarColor(
                                row.riskScore
                              )}`}
                              style={{ width: `${Math.min(100, row.riskScore)}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-semibold text-slate-700">
                            {row.riskScore} / 100
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          {row.alerts}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-sky-700">
                        {row.activeBoats} vessels
                      </td>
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
