import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Loader2, Radio, Anchor } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { BoatTrackingMap } from '../BoatTrackingMap';
import { DemoBanner } from '../ui/DemoBanner';
import { EmptyState } from '../ui/EmptyState';
import { TriggerSosModal } from '../TriggerSosModal';

const FILTER_OPTIONS = [
  { id: 'All', dot: 'bg-cyan-400' },
  { id: 'Online', dot: 'bg-emerald-400' },
  { id: 'Delayed', dot: 'bg-amber-400' },
  { id: 'Alerting', dot: 'bg-rose-400' },
];

export function LiveTrackingPage({ searchQuery }) {
  const [boats, setBoats] = useState([]);
  const [commFilter, setCommFilter] = useState('All');
  const [selectedBoatId, setSelectedBoatId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [sosModalBoat, setSosModalBoat] = useState(null);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const loadBoats = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await dashboardClient.getBoats();
      setBoats(res.boats || []);
      setSelectedBoatId((prev) => prev || res.boats?.[0]?.id || null);
    } catch (err) {
      setError(err.message || 'Could not load live tracking data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBoats(false);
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

  const statusCounts = {
    All: boats.length,
    Online: boats.filter((b) => b.commStatus === 'Online').length,
    Delayed: boats.filter((b) => b.commStatus === 'Delayed').length,
    Alerting: boats.filter((b) => b.commStatus === 'Alerting').length,
  };

  return (
    <div className="space-y-5">
      {/* Maritime AIS Radar Header Banner */}
      <section
        aria-label="Live Vessel Tracking header"
        className="relative overflow-hidden rounded-2xl border border-[#0D3B6E]/60 bg-gradient-to-br from-[#051833] via-[#092C5C] to-[#0369A1] p-6 text-white shadow-lg shadow-sky-950/15"
      >
        {/* Subtle Radar Sweep & Coordinate Grid Watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none absolute -top-14 -right-10 h-60 w-60 text-cyan-300 opacity-[0.09]"
        >
          <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="120" cy="120" r="64" stroke="currentColor" strokeWidth="1" />
          <circle cx="120" cy="120" r="32" stroke="currentColor" strokeWidth="1" />
          <path d="M120 12V228M12 120H228" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
                <Radio className="h-3 w-3 animate-pulse text-cyan-300" aria-hidden="true" />
                <span>AIS Beacon Telemetry</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-sky-100">
                <Anchor className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                <span>{boats.length} Vessels Tracked</span>
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">
              Live Vessel{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Tracking
              </span>
            </h1>
            <p className="text-sm text-sky-100/85">
              Interactive OpenStreetMap vessel coordinates, beacon status, and signal diagnostics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-xs">
              {FILTER_OPTIONS.map((opt) => {
                const active = commFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCommFilter(opt.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-white text-[#061A38] shadow-xs'
                        : 'text-sky-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${opt.dot}`}
                      aria-hidden="true"
                    />
                    <span>{opt.id}</span>
                    <span
                      className={`rounded px-1 text-[10px] font-mono ${
                        active ? 'bg-slate-100 text-slate-700' : 'bg-white/10 text-sky-200'
                      }`}
                    >
                      {statusCounts[opt.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => loadBoats(true)}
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
          heightClass="min-h-[460px] sm:min-h-[520px]"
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
