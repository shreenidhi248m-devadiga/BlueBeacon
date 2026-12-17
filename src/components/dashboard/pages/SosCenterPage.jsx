import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Loader2, RefreshCw, ShieldAlert, Siren } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { DemoBanner } from '../ui/DemoBanner';
import { EmptyState } from '../ui/EmptyState';
import { SosDetailModal } from '../SosDetailModal';
import { TriggerSosModal } from '../TriggerSosModal';
import { formatCoordinates, formatDateTime } from '../ui/formatters';

const STATUS_TABS = [
  { id: 'All', dot: 'bg-cyan-500' },
  { id: 'Active', dot: 'bg-rose-500' },
  { id: 'Acknowledged', dot: 'bg-amber-500' },
  { id: 'Dispatched', dot: 'bg-sky-500' },
  { id: 'Resolved', dot: 'bg-emerald-500' },
];

export function SosCenterPage({ user, searchQuery }) {
  const [alerts, setAlerts] = useState([]);
  const [boats, setBoats] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [selectedSos, setSelectedSos] = useState(null);
  const [triggerOpen, setTriggerOpen] = useState(false);
  const [toast, setToast] = useState('');

  const canUpdateStatus = user.role === 'officer' || user.role === 'admin';

  const loadData = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const [sosRes, boatsRes] = await Promise.all([
        dashboardClient.getSosAlerts(),
        dashboardClient.getBoats(),
      ]);
      setAlerts(sosRes.alerts || []);
      setBoats(boatsRes.boats || []);
    } catch (err) {
      setError(err.message || 'Unable to load SOS alerts.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  async function handleUpdateStatus(sosId, payload) {
    const res = await dashboardClient.updateSosStatus(sosId, payload);
    setAlerts((prev) => prev.map((a) => (a.id === sosId ? res.alert : a)));
    setToast(res.message);
  }

  async function handleTriggerSos(payload) {
    const res = await dashboardClient.createSosAlert(payload);
    setToast(res.message);
    await loadData(true);
  }

  const normalized = searchQuery.trim().toLowerCase();
  const filteredAlerts = alerts.filter((a) => {
    const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
    const matchesSearch =
      !normalized ||
      a.id.toLowerCase().includes(normalized) ||
      a.boatId.toLowerCase().includes(normalized) ||
      a.boatName.toLowerCase().includes(normalized) ||
      a.region.toLowerCase().includes(normalized);
    return matchesStatus && matchesSearch;
  });

  const statusCounts = {
    All: alerts.length,
    Active: alerts.filter((a) => a.status === 'Active').length,
    Acknowledged: alerts.filter((a) => a.status === 'Acknowledged').length,
    Dispatched: alerts.filter((a) => a.status === 'Dispatched').length,
    Resolved: alerts.filter((a) => a.status === 'Resolved').length,
  };

  return (
    <div className="space-y-5">
      {/* Maritime SOS Dispatch Hero Header */}
      <section
        aria-label="SOS Emergency Center header"
        className="relative overflow-hidden rounded-2xl border border-[#0D3B6E]/60 bg-gradient-to-br from-[#051833] via-[#092C5C] to-[#0369A1] p-6 text-white shadow-lg shadow-sky-950/15"
      >
        {/* Subtle Distress Beacon Rings Watermark */}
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
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
                <span
                  className={`h-2 w-2 rounded-full ${
                    statusCounts.Active > 0
                      ? 'animate-pulse bg-rose-400'
                      : 'bg-emerald-400'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {statusCounts.Active > 0
                    ? `${statusCounts.Active} Active Distress Alert${statusCounts.Active > 1 ? 's' : ''}`
                    : 'All Distress Channels Clear'}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-sky-100">
                <Siren className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                <span>{alerts.length} Total Logged</span>
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">
              SOS Emergency{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Center
              </span>
            </h1>
            <p className="text-sm text-sky-100/85">
              Coordinate distress alerts, review coordinates, and manage response dispatch status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-cyan-300' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => setTriggerOpen(true)}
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

      {/* Status Filter Pills with Live Counts */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-[#072B53] bg-[#072B53] text-white shadow-xs'
                    : 'border-slate-200/90 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50/60 hover:text-slate-900'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${tab.dot}`} aria-hidden="true" />
                <span>{tab.id}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                    active ? 'bg-white/15 text-cyan-200' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {statusCounts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldAlert className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
          <span>Showing {filteredAlerts.length} of {alerts.length} alert records</span>
        </span>
      </div>

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" aria-hidden="true" />
          <span>Loading SOS queue...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : filteredAlerts.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title="No SOS alerts match this filter"
          description="No distress records matched your current status filter or search query."
        />
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-sm shadow-sky-950/[0.04]">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#061A38] via-sky-500 to-cyan-400"
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/75 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3.5">Alert ID</th>
                  <th className="px-4 py-3.5">Boat</th>
                  <th className="px-4 py-3.5">Last Location</th>
                  <th className="px-4 py-3.5">Timestamp</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Response Status</th>
                  <th className="px-4 py-3.5">Source</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAlerts.map((alert) => (
                  <tr
                    key={alert.id}
                    className="transition-colors hover:bg-sky-50/45"
                  >
                    <td className="px-4 py-3.5 font-mono font-semibold text-slate-900">
                      {alert.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{alert.boatName}</p>
                      <p className="text-xs text-slate-500">
                        {alert.boatId} • {alert.region}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-700">
                      {formatCoordinates(alert.lat, alert.lng)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {formatDateTime(alert.triggeredAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={alert.priority} size="sm" />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={alert.status} size="sm" />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        value={alert.dataOrigin === 'live' ? 'Live' : 'Demonstration'}
                        size="sm"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedSos(alert)}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
                      >
                        {canUpdateStatus ? 'Update Status' : 'View Details'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <SosDetailModal
        alert={selectedSos}
        canUpdateStatus={canUpdateStatus}
        onClose={() => setSelectedSos(null)}
        onUpdateStatus={handleUpdateStatus}
      />

      <TriggerSosModal
        open={triggerOpen}
        boats={boats}
        onClose={() => setTriggerOpen(false)}
        onSubmit={handleTriggerSos}
      />
    </div>
  );
}
