import { useCallback, useEffect, useState } from 'react';
import { Loader2, Save, ShieldCheck, Users, Sliders } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { RoleBadge } from '../../ui/RoleBadge';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfirmModal } from '../ui/ConfirmModal';

export function SettingsPage({ user, onUserUpdated }) {
  const [fullName, setFullName] = useState(user.fullName || '');
  const [vesselName, setVesselName] = useState(user.vesselName || '');
  const [vesselRegistration, setVesselRegistration] = useState(user.vesselRegistration || '');
  const [prefs, setPrefs] = useState(
    user.preferences || {
      smsAlerts: true,
      emailDigests: true,
      soundAlarm: true,
      units: 'nautical',
    }
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  // Administrator-only state
  const isAdmin = user.role === 'admin';
  const [adminUsers, setAdminUsers] = useState([]);
  const [platformSettings, setPlatformSettings] = useState(null);
  const [loadingAdmin, setLoadingAdmin] = useState(isAdmin);
  const [pendingAction, setPendingAction] = useState(null);
  const [processingAction, setProcessingAction] = useState(false);
  const [adminNotice, setAdminNotice] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdmin(true);
    try {
      const [usersRes, settingsRes] = await Promise.all([
        dashboardClient.getAdminUsers(),
        dashboardClient.getAdminSettings(),
      ]);
      setAdminUsers(usersRes.users || []);
      setPlatformSettings(settingsRes.settings || null);
    } catch {
      // Handled gracefully
    } finally {
      setLoadingAdmin(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  async function handleSaveProfile(event) {
    event.preventDefault();
    setProfileNotice('');
    setProfileError('');
    setSavingProfile(true);
    try {
      const res = await dashboardClient.updateProfile({
        fullName,
        vesselName,
        vesselRegistration,
        preferences: prefs,
      });
      onUserUpdated?.(res.user);
      setProfileNotice(res.message);
    } catch (err) {
      setProfileError(err.message || 'Unable to save settings.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleExecuteAdminAction() {
    if (!pendingAction) return;
    setProcessingAction(true);
    setAdminNotice('');
    try {
      if (pendingAction.type === 'approve') {
        const res = await dashboardClient.approveOfficer(pendingAction.user.id);
        setAdminNotice(res.message);
      } else if (pendingAction.type === 'update') {
        const res = await dashboardClient.updateAdminUser(pendingAction.user.id, {
          role: pendingAction.nextRole,
          status: pendingAction.nextStatus,
        });
        setAdminNotice(res.message);
      }
      await loadAdminData();
    } catch (err) {
      setAdminNotice(err.message || 'Admin update failed.');
    } finally {
      setProcessingAction(false);
      setPendingAction(null);
    }
  }

  async function handleSavePlatformSettings(event) {
    event.preventDefault();
    if (!platformSettings) return;
    const res = await dashboardClient.updateAdminSettings(platformSettings);
    setPlatformSettings(res.settings);
    setAdminNotice(res.message);
  }

  const initials = (user.fullName || 'BB')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div className="space-y-6">
      {/* Maritime Settings & Governance Hero Header */}
      <section
        aria-label="Settings and Access Control header"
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

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>Access &amp; Telemetry Preferences</span>
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">
              Settings &amp;{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Access Control
              </span>
            </h1>
            <p className="text-sm text-sky-100/85">
              Manage your profile, alert notification preferences, and role-governed configuration.
            </p>
          </div>

          <div className="shrink-0 self-start rounded-xl border border-white/15 bg-white/95 px-2.5 py-1.5 shadow-sm sm:self-center">
            <RoleBadge role={user.role} />
          </div>
        </div>
      </section>

      {/* Profile & Preferences */}
      <form
        onSubmit={handleSaveProfile}
        className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm shadow-sky-950/[0.04]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#061A38] via-sky-500 to-cyan-400"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pt-0.5 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#072B53] to-[#0369A1] font-display text-sm font-bold text-cyan-200 shadow-xs">
              {initials}
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Profile &amp; Preferences
              </h2>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <RoleBadge role={user.role} />
        </div>

        {profileNotice && (
          <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            {profileNotice}
          </p>
        )}
        {profileError && (
          <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
            {profileError}
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-fullname" className="block text-xs font-semibold text-slate-700">
              Display Name
            </label>
            <input
              id="set-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="set-units" className="block text-xs font-semibold text-slate-700">
              Distance &amp; Speed Units
            </label>
            <select
              id="set-units"
              value={prefs.units}
              onChange={(e) => setPrefs((p) => ({ ...p, units: e.target.value }))}
              className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
            >
              <option value="nautical">Nautical (NM / Knots)</option>
              <option value="metric">Metric (km / km/h)</option>
            </select>
          </div>

          {user.role === 'fisherman' && (
            <>
              <div>
                <label htmlFor="set-vessel" className="block text-xs font-semibold text-slate-700">
                  Primary Vessel Name
                </label>
                <input
                  id="set-vessel"
                  type="text"
                  value={vesselName}
                  onChange={(e) => setVesselName(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="set-reg" className="block text-xs font-semibold text-slate-700">
                  Boat Registration ID
                </label>
                <input
                  id="set-reg"
                  type="text"
                  value={vesselRegistration}
                  onChange={(e) => setVesselRegistration(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
          {[
            { key: 'smsAlerts', label: 'SOS SMS Dispatch Alerts' },
            { key: 'emailDigests', label: 'Daily Risk Email Digest' },
            { key: 'soundAlarm', label: 'Audible Watchroom Alert' },
          ].map((item) => {
            const checked = Boolean(prefs[item.key]);
            return (
              <label
                key={item.key}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-semibold transition-all ${
                  checked
                    ? 'border-sky-300 bg-sky-50/55 text-slate-900 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50/70'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-sky-600 accent-sky-600"
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#051B38] via-[#073B6B] to-[#0284C7] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-sky-900/20 transition-all hover:-translate-y-0.5 hover:from-[#07244A] hover:to-[#0396DE] disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {savingProfile ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Save Preferences</span>
          </button>
        </div>
      </form>

      {/* Administrator-Only Governance Section */}
      {isAdmin && (
        <div className="space-y-6">
          {adminNotice && (
            <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-medium text-sky-900">
              {adminNotice}
            </div>
          )}

          {/* User & Permission Management */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 text-sky-700" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    User &amp; Role Management (Admin)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Approve Rescue Officers, assign permissions, or suspend compromised accounts
                  </p>
                </div>
              </div>
              <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            </div>

            {loadingAdmin ? (
              <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Loading user directory...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-3">User</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Governance Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {adminUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{u.fullName}</p>
                          <p className="text-slate-500">{u.email}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <RoleBadge role={u.role} />
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge
                            value={u.status === 'active' ? 'active_user' : u.status}
                            size="xs"
                          />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            {u.role === 'officer' && u.status === 'pending_approval' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingAction({
                                    type: 'approve',
                                    user: u,
                                    title: `Approve ${u.fullName}?`,
                                    message:
                                      'This will activate Rescue / Monitoring Officer permissions for this account.',
                                  })
                                }
                                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                              >
                                Approve Officer
                              </button>
                            )}

                            {u.id !== user.id && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingAction({
                                    type: 'update',
                                    user: u,
                                    nextStatus: u.status === 'suspended' ? 'active' : 'suspended',
                                    title:
                                      u.status === 'suspended'
                                        ? `Reactivate ${u.fullName}?`
                                        : `Suspend ${u.fullName}?`,
                                    message:
                                      u.status === 'suspended'
                                        ? 'Restores sign-in access for this account.'
                                        : 'Immediately revokes active sessions and blocks sign-in.',
                                  })
                                }
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                {u.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Platform Configuration */}
          {platformSettings && (
            <form
              onSubmit={handleSavePlatformSettings}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                <Sliders className="h-4 w-4 text-sky-700" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Platform Configuration (Admin)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Server-persisted telemetry thresholds and dispatch automation settings
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="cfg-hb" className="block text-xs font-semibold text-slate-700">
                    Heartbeat Interval (sec)
                  </label>
                  <input
                    id="cfg-hb"
                    type="number"
                    min={10}
                    max={300}
                    value={platformSettings.heartbeatIntervalSec}
                    onChange={(e) =>
                      setPlatformSettings((s) => ({
                        ...s,
                        heartbeatIntervalSec: Number(e.target.value),
                      }))
                    }
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cfg-delay" className="block text-xs font-semibold text-slate-700">
                    Delayed Threshold (min)
                  </label>
                  <input
                    id="cfg-delay"
                    type="number"
                    min={5}
                    max={120}
                    value={platformSettings.delayedThresholdMin}
                    onChange={(e) =>
                      setPlatformSettings((s) => ({
                        ...s,
                        delayedThresholdMin: Number(e.target.value),
                      }))
                    }
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cfg-wx" className="block text-xs font-semibold text-slate-700">
                    Weather Feed Mode
                  </label>
                  <input
                    id="cfg-wx"
                    type="text"
                    value={platformSettings.weatherFeedSource}
                    onChange={(e) =>
                      setPlatformSettings((s) => ({
                        ...s,
                        weatherFeedSource: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="rounded-xl bg-[#072B53] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A3A70]"
                >
                  Save Platform Config
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction?.title || 'Confirm Action'}
        message={pendingAction?.message || ''}
        confirmLabel="Confirm"
        tone={pendingAction?.nextStatus === 'suspended' ? 'danger' : 'primary'}
        isProcessing={processingAction}
        onConfirm={handleExecuteAdminAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
