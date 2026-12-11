import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { DemoBanner } from '../ui/DemoBanner';
import { EmptyState } from '../ui/EmptyState';
import { SosDetailModal } from '../SosDetailModal';
import { TriggerSosModal } from '../TriggerSosModal';
import { formatCoordinates, formatDateTime } from '../ui/formatters';

export function SosCenterPage({ user, searchQuery }) {
  const [alerts, setAlerts] = useState([]);
  const [boats, setBoats] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSos, setSelectedSos] = useState(null);
  const [triggerOpen, setTriggerOpen] = useState(false);
  const [toast, setToast] = useState('');

  const canUpdateStatus = user.role === 'officer' || user.role === 'admin';

  const loadData = useCallback(async () => {
    setLoading(true);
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
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleUpdateStatus(sosId, payload) {
    const res = await dashboardClient.updateSosStatus(sosId, payload);
    setAlerts((prev) => prev.map((a) => (a.id === sosId ? res.alert : a)));
    setToast(res.message);
  }

  async function handleTriggerSos(payload) {
    const res = await dashboardClient.createSosAlert(payload);
    setToast(res.message);
    await loadData();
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

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            SOS Emergency Center
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Coordinate distress alerts, review coordinates, and manage response dispatch status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setTriggerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Log SOS Alert</span>
          </button>
        </div>
      </div>

      {toast && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          {toast}
        </div>
      )}

      <DemoBanner />

      <div className="flex flex-wrap gap-2">
        {['All', 'Active', 'Acknowledged', 'Dispatched', 'Resolved'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === status
                ? 'border-sky-600 bg-sky-50 text-sky-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {status}
          </button>
        ))}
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
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Alert ID</th>
                  <th className="px-4 py-3">Boat</th>
                  <th className="px-4 py-3">Last Location</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Response Status</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAlerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-mono font-semibold text-slate-900">
                      {alert.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{alert.boatName}</p>
                      <p className="text-slate-500">{alert.boatId} • {alert.region}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-700">
                      {formatCoordinates(alert.lat, alert.lng)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {formatDateTime(alert.triggeredAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={alert.priority} size="xs" />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={alert.status} size="xs" />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        value={alert.dataOrigin === 'live' ? 'Live' : 'Demonstration'}
                        size="xs"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedSos(alert)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
