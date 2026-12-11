import { useEffect, useState } from 'react';
import { History, Loader2 } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
import { SosDetailModal } from '../SosDetailModal';
import { formatCoordinates, formatDateTime } from '../ui/formatters';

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

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Alert History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Historical SOS distress log, response timestamps, and incident resolution audit trail.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', 'Critical', 'High', 'Medium', 'Low'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriorityFilter(p)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                priorityFilter === p
                  ? 'border-sky-600 bg-sky-50 text-sky-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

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
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Alert ID</th>
                  <th className="px-4 py-3">Vessel</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Coordinates</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-mono font-semibold text-slate-900">
                      {item.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{item.boatName}</p>
                      <p className="text-slate-500">{item.boatId}</p>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-slate-700">{item.reason}</td>
                    <td className="px-4 py-3.5 font-mono text-slate-600">
                      {formatCoordinates(item.lat, item.lng)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {formatDateTime(item.triggeredAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={item.status} size="xs" />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedSos(item)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Inspect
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
    </div>
  );
}
