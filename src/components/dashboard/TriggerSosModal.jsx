import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

export function TriggerSosModal({ open, boats = [], preselectedBoat, onClose, onSubmit }) {
  const [boatId, setBoatId] = useState(preselectedBoat?.id || boats[0]?.id || '');
  const [priority, setPriority] = useState('Critical');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    setBoatId(preselectedBoat?.id || boats[0]?.id || '');
    setPriority('Critical');
    setReason('');
    setError('');

    function handleKeyDown(e) {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, preselectedBoat, boats, isSubmitting, onClose]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await onSubmit({
        boatId,
        priority,
        reason: reason.trim() || 'Manual vessel SOS distress activation',
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to log SOS alert.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trigger-sos-title"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="trigger-sos-title" className="font-display text-base font-bold text-slate-900">
                Confirm SOS Distress Log
              </h3>
              <p className="text-xs text-slate-500">
                Logs an emergency alert record for immediate watch review
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close SOS modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="sos-boat-select" className="block text-xs font-semibold text-slate-700">
              Vessel
            </label>
            <select
              id="sos-boat-select"
              value={boatId}
              onChange={(e) => setBoatId(e.target.value)}
              disabled={isSubmitting}
              className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            >
              {boats.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sos-priority-select" className="block text-xs font-semibold text-slate-700">
              Priority
            </label>
            <select
              id="sos-priority-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              disabled={isSubmitting}
              className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            >
              <option value="Critical">Critical — Immediate Distress</option>
              <option value="High">High — Propulsion / Weather Hazard</option>
              <option value="Medium">Medium — Precautionary Assist</option>
            </select>
          </div>

          <div>
            <label htmlFor="sos-reason-input" className="block text-xs font-semibold text-slate-700">
              Distress Details
            </label>
            <textarea
              id="sos-reason-input"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe engine failure, medical emergency, or weather hazard..."
              disabled={isSubmitting}
              className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !boatId}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              <span>Confirm &amp; Log SOS</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
