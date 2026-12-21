import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Loader2,
  MapPin,
  Radio,
  Save,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';
import { formatCoordinates, formatDateTime } from './ui/formatters';

const STATUS_OPTIONS = [
  {
    id: 'Active',
    dot: 'bg-rose-500',
    activeClasses: 'border-rose-500 bg-rose-50/80 text-rose-900 ring-2 ring-rose-500/15',
  },
  {
    id: 'Acknowledged',
    dot: 'bg-amber-500',
    activeClasses: 'border-amber-500 bg-amber-50/80 text-amber-900 ring-2 ring-amber-500/15',
  },
  {
    id: 'Dispatched',
    dot: 'bg-sky-500',
    activeClasses: 'border-sky-600 bg-sky-50/80 text-sky-900 ring-2 ring-sky-500/15',
  },
  {
    id: 'Resolved',
    dot: 'bg-emerald-500',
    activeClasses: 'border-emerald-500 bg-emerald-50/80 text-emerald-900 ring-2 ring-emerald-500/15',
  },
];

function getPriorityBorder(priority = '') {
  const p = priority.toLowerCase();
  if (p === 'critical') return 'border-l-rose-500';
  if (p === 'high') return 'border-l-amber-500';
  if (p === 'medium') return 'border-l-sky-500';
  return 'border-l-slate-400';
}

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
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-detail-title"
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-sky-950/25"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Maritime Incident Header Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#051833] via-[#082B59] to-[#0369A1] px-6 py-4 text-white">
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/20 text-rose-200">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-xs font-bold text-cyan-200">
                    {alert.id}
                  </span>
                  <StatusBadge value={alert.priority} size="xs" />
                  <StatusBadge
                    value={alert.dataOrigin === 'live' ? 'Live' : 'Demonstration'}
                    size="xs"
                  />
                </div>
                <h3
                  id="sos-detail-title"
                  className="mt-1.5 font-display text-lg font-bold tracking-tight text-white"
                >
                  {alert.boatName}
                </h3>
                <p className="text-xs text-sky-100/80">
                  {alert.boatId} • {alert.region}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              aria-label="Close SOS details"
              className="rounded-lg p-1.5 text-sky-200 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          {/* Telemetry Metadata Grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5">
              <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                <MapPin className="h-3 w-3 text-sky-600" aria-hidden="true" />
                Coordinates
              </p>
              <p className="mt-1 font-mono text-xs font-semibold text-slate-800">
                {formatCoordinates(alert.lat, alert.lng)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5">
              <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                <Clock className="h-3 w-3 text-sky-600" aria-hidden="true" />
                Logged At
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-800">
                {formatDateTime(alert.triggeredAt)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5">
              <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                <UserCheck className="h-3 w-3 text-sky-600" aria-hidden="true" />
                Assigned Officer
              </p>
              <p className="mt-1 truncate text-xs font-semibold text-slate-800">
                {alert.assignedOfficer || 'Unassigned'}
              </p>
            </div>
          </div>

          {/* Trigger Reason Callout */}
          <div
            className={`rounded-xl border border-slate-200/90 border-l-4 bg-white px-4 py-3 shadow-2xs ${getPriorityBorder(
              alert.priority
            )}`}
          >
            <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              <Radio className="h-3 w-3 text-rose-500" aria-hidden="true" />
              Trigger Reason
            </p>
            <p className="mt-1 text-sm leading-snug font-medium text-slate-800">
              {alert.reason}
            </p>
          </div>

          {canUpdateStatus ? (
            <form onSubmit={handleSave} className="space-y-4 border-t border-slate-100 pt-4">
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700"
                >
                  {error}
                </p>
              )}

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  Response Status
                </span>
                <div
                  className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                  role="radiogroup"
                  aria-label="Update response status"
                >
                  {STATUS_OPTIONS.map((opt) => {
                    const selected = nextStatus === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={isSaving}
                        onClick={() => setNextStatus(opt.id)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${
                          selected
                            ? opt.activeClasses
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${opt.dot}`} aria-hidden="true" />
                        <span>{opt.id}</span>
                        {selected && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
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
                  placeholder="Record coast guard acknowledgment, patrol craft assignment, or resolution notes..."
                  className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-sky-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSaving}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#051B38] via-[#073B6B] to-[#0284C7] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-sky-900/20 transition-all hover:-translate-y-0.5 hover:from-[#07244A] hover:to-[#0396DE] disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {isSaving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Save Response Status</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-200/80 bg-sky-50/60 px-4 py-3 text-xs text-slate-700">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
                <span>
                  Response status updates are restricted to Rescue Officers &amp; Administrators.
                </span>
              </span>
              <StatusBadge value={alert.status} size="xs" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
