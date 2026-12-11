import { useEffect, useState } from 'react';
import { X, AlertTriangle, Loader2, Navigation, Clock, ShieldCheck } from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';
import { formatCoordinates, formatDateTime } from './ui/formatters';

const STATUS_OPTIONS = ['Active', 'Acknowledged', 'Dispatched', 'Resolved'];

export function SosDetailModal({
  alert,
  canUpdateStatus,
  onClose,
  onUpdateStatus,
}) {
  const [nextStatus, setNextStatus] = useState(alert?.status || 'Acknowledged');
  const [notes, setNotes] = useState(alert?.notes || '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!alert) return undefined;
    setNextStatus(alert.status);
    setNotes(alert.notes || '');
    setError('');

    function handleKeyDown(e) {
      if (e.key === 'Escape' && !isSaving) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [alert, isSaving, onClose]);

  if (!alert) return null;

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    try {
      await onUpdateStatus(alert.id, { status: nextStatus, notes });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not update SOS response status.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-detail-title"
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="sos-detail-title"
                  className="font-display text-base font-bold text-slate-900"
                >
                  {alert.id} — {alert.boatName}
                </h3>
                <StatusBadge value={alert.priority} size="xs" />
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Vessel ID: {alert.boatId} • {alert.region}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close SOS details"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Navigation className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span className="font-mono font-medium text-slate-800">
                {formatCoordinates(alert.lat, alert.lng)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>{formatDateTime(alert.triggeredAt)}</span>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase">Trigger Reason</p>
            <p className="text-sm text-slate-800">{alert.reason}</p>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Assigned Officer: <strong className="text-slate-800">{alert.assignedOfficer}</strong>
            </span>
            <StatusBadge value={alert.dataOrigin === 'live' ? 'Live' : 'Demonstration'} size="xs" />
          </div>

          {canUpdateStatus ? (
            <form onSubmit={handleSave} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              {error && (
                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}

              <div>
                <label
                  htmlFor="sos-status-select"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Update Response Status
                </label>
                <select
                  id="sos-status-select"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  disabled={isSaving}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/15"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="sos-notes-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Dispatch / Response Notes
                </label>
                <textarea
                  id="sos-notes-input"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={isSaving}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/15"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSaving}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#072B53] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A3A70] disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  <span>Save Response Status</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-sky-600" aria-hidden="true" />
                Response status updates are restricted to Rescue Officers &amp; Administrators.
              </span>
              <StatusBadge value={alert.status} size="xs" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
