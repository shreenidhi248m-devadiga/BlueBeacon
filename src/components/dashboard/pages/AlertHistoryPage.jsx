import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  History,
  Loader2,
  MapPin,
  Ship,
} from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
import { SosDetailModal } from '../SosDetailModal';
import { formatCoordinates, formatDateTime } from '../ui/formatters';

const PRIORITY_TABS = [
  { id: 'All', dot: 'bg-cyan-400' },
  { id: 'Critical', dot: 'bg-rose-400' },
  { id: 'High', dot: 'bg-amber-400' },
  { id: 'Medium', dot: 'bg-sky-400' },
  { id: 'Low', dot: 'bg-slate-300' },
];

function getPriorityAccent(priority = '') {
  const level = priority.toLowerCase();
  if (level === 'critical') return 'from-rose-500 to-orange-500';
  if (level === 'high') return 'from-amber-500 to-orange-400';
  if (level === 'medium') return 'from-sky-500 to-cyan-400';
  return 'from-slate-400 to-cyan-400';
}

export function AlertHistoryPage({ user, searchQuery }) {
  const [alerts, setAlerts] = useState([]);
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSos, setSelectedSos] = useState(null);

  const canUpdateStatus = user.role === 'officer' || user.role === 'admin';

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await dashboardClient.getSosAlerts();
        if (active) setAlerts(res.alerts || []);
      } catch (err) {
        if (active) setError(err.message || 'Could not load alert history.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function handleUpdateStatus(sosId, payload) {
    const res = await dashboardClient.updateSosStatus(sosId, payload);
    setAlerts((prev) => prev.map((a) => (a.id === sosId ? res.alert : a)));
  }

  const normalized = searchQuery.trim().toLowerCase();
  const filtered = alerts.filter((a) => {
    const matchesPriority = priorityFilter === 'All' || a.priority === priorityFilter;
    const matchesSearch =
      !normalized ||
      a.id.toLowerCase().includes(normalized) ||
      a.boatId.toLowerCase().includes(normalized) ||
      a.boatName.toLowerCase().includes(normalized) ||
      a.reason.toLowerCase().includes(normalized);
    return matchesPriority && matchesSearch;
  });

  const priorityCounts = {
    All: alerts.length,
    Critical: alerts.filter((a) => a.priority === 'Critical').length,
    High: alerts.filter((a) => a.priority === 'High').length,
    Medium: alerts.filter((a) => a.priority === 'Medium').length,
    Low: alerts.filter((a) => a.priority === 'Low').length,
  };

  const resolvedCount = alerts.filter((a) => a.status === 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Maritime Incident Archive Hero Header */}
      <section
        aria-label="Alert History header"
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

        <div className="relative z-10 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
                <History className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>Incident Audit Trail</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-sky-100">
                <CheckCircle2 className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                <span>{resolvedCount} of {alerts.length} Resolved</span>
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">
              Alert{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                History
              </span>
            </h1>
            <p className="text-sm text-sky-100/85">
              Historical SOS distress log, response timestamps, and incident resolution audit trail.
            </p>
          </div>

          {/* Priority Filter Bar */}
          <div className="flex flex-wrap rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-xs">
            {PRIORITY_TABS.map((tab) => {
              const active = priorityFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPriorityFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-white text-[#061A38] shadow-xs'
                      : 'text-sky-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${tab.dot}`} aria-hidden="true" />
                  <span>{tab.id}</span>
                  <span
                    className={`rounded px-1 font-mono text-[10px] ${
                      active ? 'bg-slate-100 text-slate-700' : 'bg-white/10 text-sky-200'
                    }`}
                  >
                    {priorityCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" aria-hidden="true" />
          <span>Loading alert archive...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No historical alerts found"
          description="No alert records match the selected priority or search filter."
        />
      ) : (
        <ol className="relative space-y-3.5 before:absolute before:top-6 before:bottom-6 before:left-5 before:hidden before:w-0.5 before:bg-gradient-to-b before:from-sky-300 before:via-cyan-200 before:to-transparent sm:before:block">
          {filtered.map((item) => (
            <li key={item.id} className="relative sm:pl-12">
              {/* Timeline Node */}
              <span
                aria-hidden="true"
                className="absolute top-6 left-[14px] hidden h-3.5 w-3.5 rounded-full border-2 border-sky-600 bg-white ring-4 ring-sky-50 sm:block"
              />

              <article className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm shadow-sky-950/[0.04] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md sm:p-5">
                <div
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b ${getPriorityAccent(
                    item.priority
                  )}`}
                />

                <div className="flex flex-col justify-between gap-4 pl-2 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 font-mono text-xs font-semibold text-cyan-200">
                        {item.id}
                      </span>
                      <StatusBadge value={item.priority} size="xs" />
                      <StatusBadge value={item.status} size="xs" />
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800">
                        <Ship className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                        {item.boatName}
                        <span className="font-mono font-normal text-slate-400">
                          ({item.boatId})
                        </span>
                      </span>
                    </div>

                    <p className="text-sm font-medium text-slate-700">{item.reason}</p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 font-mono text-slate-600">
                        <MapPin className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                        {formatCoordinates(item.lat, item.lng)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {formatDateTime(item.triggeredAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center">
                    <button
                      type="button"
                      onClick={() => setSelectedSos(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/60 px-4 py-2 text-xs font-semibold text-sky-800 shadow-xs transition-all hover:border-sky-500 hover:bg-[#072B53] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Inspect</span>
                    </button>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      )}

      <SosDetailModal
        alert={selectedSos}
        canUpdateStatus={canUpdateStatus}
        onClose={() => setSelectedSos(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
