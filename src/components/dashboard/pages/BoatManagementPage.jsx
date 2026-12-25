import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Ship,
  Loader2,
  X,
  BatteryCharging,
  Signal,
  RefreshCw,
  Anchor,
  Compass,
  Hash,
  MapPin,
  Radio,
  Save,
} from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
import { formatCoordinates, formatDateTime } from '../ui/formatters';

const COMM_TABS = [
  { id: 'All', dot: 'bg-cyan-500' },
  { id: 'Online', dot: 'bg-emerald-500' },
  { id: 'Delayed', dot: 'bg-amber-500' },
  { id: 'Alerting', dot: 'bg-rose-500' },
];

const DEVICE_MODELS = [
  { id: 'BlueBeacon AIS-S2', short: 'AIS-S2', tag: 'Standard' },
  { id: 'BlueBeacon Pro-X1', short: 'Pro-X1', tag: 'Long-Range' },
  { id: 'BlueBeacon AIS-Lite', short: 'AIS-Lite', tag: 'Compact' },
];

export function BoatManagementPage({ user, searchQuery }) {
  const [boats, setBoats] = useState([]);
  const [commFilter, setCommFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    registrationId: '',
    captain: user.fullName || '',
    region: 'Mangaluru West Sector',
    deviceModel: 'BlueBeacon AIS-S2',
    lat: '12.89',
    lng: '74.66',
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState('');

  const canRegisterBoat = user.role === 'fisherman' || user.role === 'admin';

  const loadBoats = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await dashboardClient.getBoats();
      setBoats(res.boats || []);
    } catch (err) {
      setError(err.message || 'Unable to load boat registry.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBoats(false);
  }, [loadBoats]);

  useEffect(() => {
    if (!modalOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape' && !saving) setModalOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, saving]);

  async function handleRegisterSubmit(event) {
    event.preventDefault();
    setFormError('');
    if (!formState.name.trim() || !formState.registrationId.trim()) {
      setFormError('Vessel name and registration ID are required.');
      return;
    }

    setSaving(true);
    try {
      const res = await dashboardClient.createBoat({
        ...formState,
        lat: Number(formState.lat) || 12.89,
        lng: Number(formState.lng) || 74.66,
      });
      setToast(res.message);
      setModalOpen(false);
      setFormState((prev) => ({ ...prev, name: '', registrationId: '' }));
      await loadBoats(true);
    } catch (err) {
      setFormError(err.message || 'Failed to register boat.');
    } finally {
      setSaving(false);
    }
  }

  const normalized = searchQuery.trim().toLowerCase();
  const filteredBoats = boats.filter((b) => {
    const matchesComm = commFilter === 'All' || b.commStatus === commFilter;
    const matchesSearch =
      !normalized ||
      b.id.toLowerCase().includes(normalized) ||
      b.name.toLowerCase().includes(normalized) ||
      b.registrationId.toLowerCase().includes(normalized) ||
      b.region.toLowerCase().includes(normalized);
    return matchesComm && matchesSearch;
  });

  const statusCounts = {
    All: boats.length,
    Online: boats.filter((b) => b.commStatus === 'Online').length,
    Delayed: boats.filter((b) => b.commStatus === 'Delayed').length,
    Alerting: boats.filter((b) => b.commStatus === 'Alerting').length,
  };

  function getSignalLabel(strength = '') {
    return String(strength).split(' ')[0] || 'Nominal';
  }

  return (
    <div className="space-y-5">
      {/* Compact Fleet Registry Header */}
      <section
        aria-label="Boat Management header"
        className="relative overflow-hidden rounded-2xl border border-[#0D3B6E]/60 bg-gradient-to-br from-[#051833] via-[#092C5C] to-[#0369A1] px-6 py-5 text-white shadow-lg shadow-sky-950/15"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none absolute -top-14 -right-10 h-56 w-56 text-cyan-300 opacity-[0.09]"
        >
          <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="120" cy="120" r="64" stroke="currentColor" strokeWidth="1" />
          <circle cx="120" cy="120" r="32" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
                <Anchor className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                <span>{boats.length} Vessels Registered</span>
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-100">
                Simulated Demo Telemetry
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white">
              Boat{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Management
              </span>
            </h1>
            <p className="text-sm text-sky-100/80">
              Registered vessels, transponder health, and live signal status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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

            {canRegisterBoat && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-md shadow-cyan-950/25 ring-1 ring-cyan-300/50 transition-all hover:-translate-y-0.5 hover:from-cyan-400 hover:to-sky-400"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Register Vessel</span>
              </button>
            )}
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

      {/* Communication Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {COMM_TABS.map((tab) => {
            const active = commFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCommFilter(tab.id)}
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

        <span className="text-xs text-slate-500">
          {filteredBoats.length} of {boats.length} shown
        </span>
      </div>

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" aria-hidden="true" />
          <span>Loading vessel registry...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : filteredBoats.length === 0 ? (
        <EmptyState
          icon={Ship}
          title="No vessels found"
          description="No registered boats matched your current status filter or search query."
        />
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-sm shadow-sky-950/[0.04]">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#061A38] via-sky-500 to-cyan-400"
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Vessel</th>
                  <th className="px-4 py-3">Captain &amp; Sector</th>
                  <th className="px-4 py-3">Transponder Health</th>
                  <th className="px-4 py-3">Last Position</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBoats.map((boat) => (
                  <tr
                    key={boat.id}
                    className="transition-colors hover:bg-sky-50/45"
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-slate-900 px-2 py-1 font-mono text-xs font-semibold text-cyan-200">
                          {boat.id}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-slate-900">{boat.name}</p>
                            {boat.dataOrigin === 'live' && (
                              <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                Live
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-xs text-slate-400">
                            {boat.registrationId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-medium text-slate-800">{boat.captain}</p>
                      <p className="text-xs text-slate-500">{boat.region}</p>
                    </td>
                    <td
                      className="px-4 py-3.5 whitespace-nowrap"
                      title={`${boat.deviceModel} • ${boat.signalStrength}`}
                    >
                      <div className="flex items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                          <BatteryCharging className="h-3.5 w-3.5" aria-hidden="true" />
                          {boat.batteryPct}%
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 font-medium text-sky-700">
                          <Signal className="h-3.5 w-3.5" aria-hidden="true" />
                          {getSignalLabel(boat.signalStrength)}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{boat.deviceModel}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-mono text-xs text-slate-700">
                        {formatCoordinates(boat.lat, boat.lng)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatDateTime(boat.lastReportedAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <StatusBadge value={boat.commStatus} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Register Vessel Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="register-boat-title"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-sky-950/25"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Maritime Header Banner */}
            <div className="relative overflow-hidden bg-gradient-to-r from-[#051833] via-[#082B59] to-[#0369A1] px-6 py-4 text-white">
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-white/10 text-cyan-200 backdrop-blur-xs">
                    <Ship className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-cyan-200 uppercase">
                      <Anchor className="h-3 w-3" aria-hidden="true" />
                      Fleet Onboarding
                    </span>
                    <h2
                      id="register-boat-title"
                      className="font-display text-lg font-bold tracking-tight text-white"
                    >
                      Register New Vessel
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-sky-200 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4 p-6">
              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                >
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="boat-name" className="block text-xs font-semibold text-slate-700">
                    Vessel Name <span className="text-sky-600">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <Ship
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="boat-name"
                      type="text"
                      required
                      disabled={saving}
                      value={formState.name}
                      onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                      placeholder="FV Ocean Pearl"
                      className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="boat-reg" className="block text-xs font-semibold text-slate-700">
                    Registration ID <span className="text-sky-600">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <Hash
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="boat-reg"
                      type="text"
                      required
                      disabled={saving}
                      value={formState.registrationId}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, registrationId: e.target.value }))
                      }
                      placeholder="IND-KA-8821"
                      className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 font-mono text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-700">
                  AIS Transponder Model
                </span>
                <div
                  className="grid grid-cols-3 gap-2"
                  role="radiogroup"
                  aria-label="Select AIS transponder model"
                >
                  {DEVICE_MODELS.map((model) => {
                    const active = formState.deviceModel === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={saving}
                        onClick={() => setFormState((p) => ({ ...p, deviceModel: model.id }))}
                        className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-all ${
                          active
                            ? 'border-sky-600 bg-sky-50/80 text-sky-950 ring-2 ring-sky-500/15'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                          <Radio
                            className={`h-3.5 w-3.5 ${active ? 'text-sky-600' : 'text-slate-400'}`}
                            aria-hidden="true"
                          />
                          {model.short}
                        </span>
                        <span className="mt-0.5 pl-5 text-[10px] font-medium text-slate-500">
                          {model.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="boat-region" className="block text-xs font-semibold text-slate-700">
                  Operating Sector
                </label>
                <div className="relative mt-1.5">
                  <Compass
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="boat-region"
                    type="text"
                    disabled={saving}
                    value={formState.region}
                    onChange={(e) => setFormState((p) => ({ ...p, region: e.target.value }))}
                    className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <MapPin className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                  Home Anchorage Coordinates
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="boat-lat" className="block text-[11px] font-semibold text-slate-600">
                      Latitude (°N)
                    </label>
                    <input
                      id="boat-lat"
                      type="number"
                      step="0.001"
                      disabled={saving}
                      value={formState.lat}
                      onChange={(e) => setFormState((p) => ({ ...p, lat: e.target.value }))}
                      className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="boat-lng" className="block text-[11px] font-semibold text-slate-600">
                      Longitude (°E)
                    </label>
                    <input
                      id="boat-lng"
                      type="number"
                      step="0.001"
                      disabled={saving}
                      value={formState.lng}
                      onChange={(e) => setFormState((p) => ({ ...p, lng: e.target.value }))}
                      className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                <span className="text-[11px] text-slate-400">
                  Registered vessels appear as Live telemetry.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#051B38] via-[#073B6B] to-[#0284C7] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-sky-900/20 transition-all hover:-translate-y-0.5 hover:from-[#07244A] hover:to-[#0396DE] disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>Save Vessel</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
