import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ship,
  Radio,
  AlertTriangle,
  ShieldAlert,
  RefreshCw,
  ArrowRight,
  Clock,
  Activity,
  Loader2,
} from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatCard } from '../ui/StatCard';
import { DemoBanner } from '../ui/DemoBanner';
import { StatusBadge } from '../ui/StatusBadge';
import { BoatTrackingMap } from '../BoatTrackingMap';
import { RiskChartsPanel } from '../RiskChartsPanel';
import { AiInsightsPanel } from '../AiInsightsPanel';
import { SosDetailModal } from '../SosDetailModal';
import { TriggerSosModal } from '../TriggerSosModal';
import { formatCoordinates, formatDateTime } from '../ui/formatters';

export function OverviewPage({ user, searchQuery }) {
  const [range, setRange] = useState('7d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [selectedBoatId, setSelectedBoatId] = useState(null);
  const [selectedSos, setSelectedSos] = useState(null);
  const [sosModalBoat, setSosModalBoat] = useState(null);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const canUpdateSos = user.role === 'officer' || user.role === 'admin';

  const loadOverview = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');

      try {
        const result = await dashboardClient.getOverview(range);
        setData(result);
        setSelectedBoatId((prev) => prev || result.boats?.[0]?.id || null);
      } catch (err) {
        setError(err.message || 'Unable to load Marine Safety Overview.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [range]
  );

  useEffect(() => {
    loadOverview(false);
  }, [loadOverview]);

  async function handleUpdateSosStatus(sosId, payload) {
    const res = await dashboardClient.updateSosStatus(sosId, payload);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sosAlerts: prev.sosAlerts.map((item) => (item.id === sosId ? res.alert : item)),
      };
    });
    setToast(res.message);
  }

  async function handleCreateSos(payload) {
    const res = await dashboardClient.createSosAlert(payload);
    setToast(res.message);
    await loadOverview(true);
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredBoats = (data?.boats || []).filter(
    (b) =>
      !normalizedQuery ||
      b.id.toLowerCase().includes(normalizedQuery) ||
      b.name.toLowerCase().includes(normalizedQuery) ||
      b.region.toLowerCase().includes(normalizedQuery)
  );

  const filteredSos = (data?.sosAlerts || []).filter(
    (s) =>
      !normalizedQuery ||
      s.id.toLowerCase().includes(normalizedQuery) ||
      s.boatId.toLowerCase().includes(normalizedQuery) ||
      s.boatName.toLowerCase().includes(normalizedQuery)
  );

  if (loading) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="h-7 w-7 animate-spin text-sky-600" aria-hidden="true" />
        <p className="text-sm font-medium">Loading Marine Safety Overview...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900">
        <h2 className="font-display text-base font-bold">Unable to Load Dashboard</h2>
        <p className="mt-1 text-sm">{error}</p>
        <button
          type="button"
          onClick={() => loadOverview(false)}
          className="mt-4 rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
        >
          Retry
        </button>
      </div>
    );
  }

  const summary = data?.summary || {};

  return (
    <div className="space-y-6">
      {/* Maritime Command Hero Header */}
      <section
        aria-label="Marine Safety Overview header"
        className="relative overflow-hidden rounded-2xl border border-[#0D3B6E]/60 bg-gradient-to-br from-[#051833] via-[#092C5C] to-[#0369A1] p-6 text-white shadow-lg shadow-sky-950/15"
      >
        {/* Subtle Compass / Radar Watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none absolute -top-16 -right-12 h-64 w-64 text-cyan-300 opacity-[0.09]"
        >
          <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="120" cy="120" r="68" stroke="currentColor" strokeWidth="1" />
          <circle cx="120" cy="120" r="36" stroke="currentColor" strokeWidth="1" />
          <path d="M120 12V228M12 120H228" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" aria-hidden="true" />
              <span>Coastal Safety Command</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.85rem]">
              Marine Safety{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Overview
              </span>
            </h1>
            <p className="max-w-2xl text-sm text-sky-100/85">
              Monitor boat activity, emergency alerts, and regional risk insights in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="overview-range" className="sr-only">
              Time period filter
            </label>
            <select
              id="overview-range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white shadow-xs backdrop-blur-xs transition-colors hover:bg-white/15 focus:border-cyan-300 focus:outline-none [&>option]:bg-slate-900 [&>option]:text-white"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>

            <button
              type="button"
              onClick={() => loadOverview(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white shadow-xs backdrop-blur-xs transition-colors hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-cyan-300' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSosModalBoat(filteredBoats[0] || null);
                setSosModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-rose-950/30 ring-1 ring-rose-400/40 transition-all hover:-translate-y-0.5 hover:from-rose-500 hover:to-rose-400"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Log SOS Alert</span>
            </button>
          </div>
        </div>
      </section>

      {toast && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} className="font-semibold underline">
            Dismiss
          </button>
        </div>
      )}

      <DemoBanner />

      {/* Four Summary Cards */}
      <section aria-label="Key marine safety statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Registered Boats"
          value={summary.registeredBoats ?? 0}
          description={
            user.role === 'fisherman'
              ? 'Your registered vessels'
              : 'Fleet vessels in scope'
          }
          icon={Ship}
          indicatorText="Tracked"
          indicatorTone="sky"
          isDemo
        />
        <StatCard
          title="Reporting Boats"
          value={summary.reportingBoats ?? 0}
          description="Recent beacon telemetry received"
          icon={Radio}
          indicatorText="Active link"
          indicatorTone="emerald"
          isDemo
        />
        <StatCard
          title="Active SOS Alerts"
          value={summary.activeSosAlerts ?? 0}
          description="Unresolved distress alerts"
          icon={AlertTriangle}
          indicatorText={summary.activeSosAlerts > 0 ? 'Needs review' : 'All clear'}
          indicatorTone={summary.activeSosAlerts > 0 ? 'rose' : 'emerald'}
          isDemo
        />
        <StatCard
          title="Regional Risk Level"
          value={summary.regionalRiskLevel || 'Moderate (Demo)'}
          description="Demonstration corridor risk index"
          icon={ShieldAlert}
          indicatorText="Advisory"
          indicatorTone="amber"
          isDemo
        />
      </section>

      {/* Interactive Boat Tracking Map */}
      <section aria-label="Boat tracking map">
        <BoatTrackingMap
          boats={filteredBoats}
          selectedBoatId={selectedBoatId}
          onSelectBoat={setSelectedBoatId}
          onTriggerSos={(boat) => {
            setSosModalBoat(boat);
            setSosModalOpen(true);
          }}
        />
      </section>

      {/* SOS Emergency Center Preview + Recent Activity */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        {/* SOS Emergency Center Preview */}
        <section
          aria-label="SOS Emergency Center preview"
          className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm shadow-sky-950/[0.04] xl:col-span-8"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#061A38] via-sky-500 to-cyan-400"
          />
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                SOS Emergency Center Preview
              </h2>
              <p className="text-xs text-slate-500">
                Recent distress alerts with coordinates and server-verified response status
              </p>
            </div>
            <Link
              to="/sos"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-100/80 hover:text-sky-900"
            >
              <span>Open SOS Center</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50/80">
                <tr className="border-b border-slate-200/80 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  <th className="py-2.5 pr-3 pl-3.5">Alert / Boat</th>
                  <th className="py-2.5 pr-3">Last Location</th>
                  <th className="py-2.5 pr-3">Timestamp</th>
                  <th className="py-2.5 pr-3">Priority</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 pr-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSos.slice(0, 4).map((alert) => (
                  <tr key={alert.id} className="transition-colors hover:bg-sky-50/45">
                    <td className="py-3 pr-3 pl-3.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold text-cyan-200">
                          {alert.id}
                        </span>
                        <span className="text-xs font-medium text-slate-600">
                          {alert.boatId} • {alert.boatName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-slate-700">
                      {formatCoordinates(alert.lat, alert.lng)}
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600">
                      {formatDateTime(alert.triggeredAt)}
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge value={alert.priority} size="xs" />
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge value={alert.status} size="xs" />
                    </td>
                    <td className="py-3 pr-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedSos(alert)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
                      >
                        {canUpdateSos ? 'View / Update' : 'View Details'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Activity Timeline */}
        <section
          aria-label="Recent activity"
          className="relative self-start overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm shadow-sky-950/[0.04] sm:p-5 xl:col-span-4"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 to-sky-500"
          />
          <div className="mb-3 flex items-center justify-between pt-0.5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Recent Activity
              </h2>
              <p className="text-xs text-slate-500">Latest fleet &amp; SOS updates</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-200/70 bg-sky-50 text-sky-600">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>

          <ol className="relative space-y-2.5 before:absolute before:top-2 before:bottom-2 before:left-[3px] before:w-0.5 before:bg-slate-100">
            {(data?.activity || []).slice(0, 3).map((event) => (
              <li
                key={event.id}
                className="relative flex items-start gap-2.5 rounded-xl py-1 pr-1 transition-colors hover:bg-slate-50/80"
              >
                <span className="relative z-10 mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cyan-500 ring-4 ring-white" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] font-semibold text-slate-900">
                      {event.title}
                    </p>
                    <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-500">
                      {event.refId}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p
                      title={event.detail}
                      className="truncate text-xs text-slate-600"
                    >
                      {event.detail}
                    </p>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {formatDateTime(event.timestamp)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Regional Risk Analytics Preview (Officer & Admin) */}
      {data?.analytics ? (
        <section aria-label="Regional Risk Analytics preview" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Regional Risk Analytics
              </h2>
              <p className="text-xs text-slate-500">
                Corridor risk distribution and historical vessel reporting trends
              </p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900"
            >
              <span>Full Analytics</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <RiskChartsPanel analytics={data.analytics} compact />
        </section>
      ) : (
        <section className="flex items-center gap-3 rounded-2xl border border-sky-200/75 bg-gradient-to-r from-sky-50/75 via-white to-cyan-50/40 px-4 py-3 text-xs text-slate-600 shadow-xs">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="leading-relaxed">
            <strong className="font-semibold text-slate-900">
              Vessel-Scoped Access:
            </strong>{' '}
            Fleet-wide regional risk analytics are restricted to Rescue / Monitoring Officers
            and Administrators. You can view your own vessel telemetry and AI decision-support
            insights below.
          </p>
        </section>
      )}

      {/* Explainable AI Preview */}
      <section aria-label="AI Risk Insights preview">
        <AiInsightsPanel aiInsights={data?.aiInsights} showAll={false} />
      </section>

      <SosDetailModal
        alert={selectedSos}
        canUpdateStatus={canUpdateSos}
        onClose={() => setSelectedSos(null)}
        onUpdateStatus={handleUpdateSosStatus}
      />

      <TriggerSosModal
        open={sosModalOpen}
        boats={data?.boats || []}
        preselectedBoat={sosModalBoat}
        onClose={() => setSosModalOpen(false)}
        onSubmit={handleCreateSos}
      />
    </div>
  );
}
