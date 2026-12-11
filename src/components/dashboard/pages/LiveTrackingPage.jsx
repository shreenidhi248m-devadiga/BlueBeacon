import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Loader2 } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { BoatTrackingMap } from '../BoatTrackingMap';
import { DemoBanner } from '../ui/DemoBanner';
import { EmptyState } from '../ui/EmptyState';
import { TriggerSosModal } from '../TriggerSosModal';

export function LiveTrackingPage({ searchQuery }) {
  const [boats, setBoats] = useState([]);
  const [commFilter, setCommFilter] = useState('All');
  const [selectedBoatId, setSelectedBoatId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sosModalBoat, setSosModalBoat] = useState(null);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const loadBoats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardClient.getBoats();
      setBoats(res.boats || []);
      setSelectedBoatId((prev) => prev || res.boats?.[0]?.id || null);
    } catch (err) {
      setError(err.message || 'Could not load live tracking data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBoats();
  }, [loadBoats]);

  async function handleCreateSos(payload) {
    const res = await dashboardClient.createSosAlert(payload);
    setToast(res.message);
  }

  const normalized = searchQuery.trim().toLowerCase();
  const filteredBoats = boats.filter((b) => {
    const matchesSearch =
      !normalized ||
      b.id.toLowerCase().includes(normalized) ||
      b.name.toLowerCase().includes(normalized) ||
      b.region.toLowerCase().includes(normalized);
    const matchesComm = commFilter === 'All' || b.commStatus === commFilter;
    return matchesSearch && matchesComm;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Live Vessel Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Interactive OpenStreetMap vessel coordinates, beacon status, and signal diagnostics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Online', 'Delayed', 'Alerting'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setCommFilter(status)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                commFilter === status
                  ? 'border-sky-600 bg-sky-50 text-sky-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}

          <button
            type="button"
            onClick={loadBoats}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {toast && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          {toast}
        </div>
      )}

      <DemoBanner />

      {loading ? (
        <div className="flex min-h-[360px] items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" aria-hidden="true" />
          <span>Loading vessel coordinates...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : filteredBoats.length === 0 ? (
        <EmptyState
          title="No matching vessels"
          description="Try clearing your search query or switching the communication status filter."
        />
      ) : (
        <BoatTrackingMap
          boats={filteredBoats}
          selectedBoatId={selectedBoatId}
          onSelectBoat={setSelectedBoatId}
          onTriggerSos={(boat) => {
            setSosModalBoat(boat);
            setSosModalOpen(true);
          }}
          heightClass="h-[460px] sm:h-[520px]"
        />
      )}

      <TriggerSosModal
        open={sosModalOpen}
        boats={boats}
        preselectedBoat={sosModalBoat}
        onClose={() => setSosModalOpen(false)}
        onSubmit={handleCreateSos}
      />
    </div>
  );
}
