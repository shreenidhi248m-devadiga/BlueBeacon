import { useCallback, useEffect, useState } from 'react';
import { Plus, Ship, Loader2, X, BatteryCharging, Signal } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { DemoBanner } from '../ui/DemoBanner';
import { EmptyState } from '../ui/EmptyState';
import { formatCoordinates, formatDateTime } from '../ui/formatters';

export function BoatManagementPage({ user, searchQuery }) {
  const [boats, setBoats] = useState([]);
  const [loading, setLoading] = useState(true);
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

  const loadBoats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardClient.getBoats();
      setBoats(res.boats || []);
    } catch (err) {
      setError(err.message || 'Unable to load boat registry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBoats();
  }, [loadBoats]);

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
      await loadBoats();
    } catch (err) {
      setFormError(err.message || 'Failed to register boat.');
    } finally {
      setSaving(false);
    }
  }

  const normalized = searchQuery.trim().toLowerCase();
  const filteredBoats = boats.filter(
    (b) =>
      !normalized ||
      b.id.toLowerCase().includes(normalized) ||
      b.name.toLowerCase().includes(normalized) ||
      b.registrationId.toLowerCase().includes(normalized) ||
      b.region.toLowerCase().includes(normalized)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Boat Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Registered vessels, AIS transponder hardware health, and signal diagnostics.
          </p>
        </div>

        {canRegisterBoat && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#072B53] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0A3A70]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Register Vessel</span>
          </button>
        )}
      </div>

      {toast && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          {toast}
        </div>
      )}

      <DemoBanner />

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
          description="No registered boats matched your search query."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Vessel &amp; ID</th>
                  <th className="px-4 py-3">Captain &amp; Sector</th>
                  <th className="px-4 py-3">Device &amp; Health</th>
                  <th className="px-4 py-3">Last Coordinates</th>
                  <th className="px-4 py-3">Comm Status</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Last Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBoats.map((boat) => (
                  <tr key={boat.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{boat.name}</p>
                      <p className="font-mono text-slate-500">
                        {boat.id} • {boat.registrationId}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800">{boat.captain}</p>
                      <p className="text-slate-500">{boat.region}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800">{boat.deviceModel}</p>
                      <div className="mt-0.5 flex items-center gap-3 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <BatteryCharging className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                          {boat.batteryPct}%
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Signal className="h-3 w-3 text-sky-600" aria-hidden="true" />
                          {boat.signalStrength}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-700">
                      {formatCoordinates(boat.lat, boat.lng)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={boat.commStatus} size="xs" />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        value={boat.dataOrigin === 'live' ? 'Live' : 'Demonstration'}
                        size="xs"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {formatDateTime(boat.lastReportedAt)}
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
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="register-boat-title"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 id="register-boat-title" className="font-display text-base font-bold text-slate-900">
                Register New Vessel
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-3">
              {formError && (
                <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {formError}
                </p>
              )}

              <div>
                <label htmlFor="boat-name" className="block text-xs font-semibold text-slate-700">
                  Vessel Name *
                </label>
                <input
                  id="boat-name"
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                  placeholder="FV Ocean Pearl"
                  className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="boat-reg" className="block text-xs font-semibold text-slate-700">
                    Registration ID *
                  </label>
                  <input
                    id="boat-reg"
                    type="text"
                    required
                    value={formState.registrationId}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, registrationId: e.target.value }))
                    }
                    placeholder="IND-KA-8821"
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="boat-device" className="block text-xs font-semibold text-slate-700">
                    Device Model
                  </label>
                  <select
                    id="boat-device"
                    value={formState.deviceModel}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, deviceModel: e.target.value }))
                    }
                    className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  >
                    <option value="BlueBeacon AIS-S2">BlueBeacon AIS-S2</option>
                    <option value="BlueBeacon Pro-X1">BlueBeacon Pro-X1</option>
                    <option value="BlueBeacon AIS-Lite">BlueBeacon AIS-Lite</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="boat-region" className="block text-xs font-semibold text-slate-700">
                  Operating Sector
                </label>
                <input
                  id="boat-region"
                  type="text"
                  value={formState.region}
                  onChange={(e) => setFormState((p) => ({ ...p, region: e.target.value }))}
                  className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="boat-lat" className="block text-xs font-semibold text-slate-700">
                    Home Lat
                  </label>
                  <input
                    id="boat-lat"
                    type="number"
                    step="0.001"
                    value={formState.lat}
                    onChange={(e) => setFormState((p) => ({ ...p, lat: e.target.value }))}
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="boat-lng" className="block text-xs font-semibold text-slate-700">
                    Home Lng
                  </label>
                  <input
                    id="boat-lng"
                    type="number"
                    step="0.001"
                    value={formState.lng}
                    onChange={(e) => setFormState((p) => ({ ...p, lng: e.target.value }))}
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#072B53] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A3A70] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  <span>Save Vessel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
