import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MessageSquareWarning,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfirmModal } from '../ui/ConfirmModal';
import { formatDateTime } from '../ui/formatters';

const CATEGORIES = [
  {
    id: 'Issue Report',
    label: 'Issue Report',
    icon: AlertCircle,
  },
  {
    id: 'Device Hardware',
    label: 'Beacon Hardware',
    icon: Radio,
  },
  {
    id: 'Safety Feedback',
    label: 'Safety & UX',
    icon: ShieldCheck,
  },
];

const QUICK_TEMPLATES = [
  {
    category: 'Device Hardware',
    subject: 'Intermittent AIS heartbeat or weak beacon signal',
    description: 'Vessel ID: \nSector: \nObserved signal / battery behavior: ',
  },
  {
    category: 'Issue Report',
    subject: 'Map marker or sector boundary discrepancy',
    description: 'Vessel ID: \nCoordinates shown: \nExpected location: ',
  },
  {
    category: 'Safety Feedback',
    subject: 'Watchroom alert or SOS workflow suggestion',
    description: 'Workflow area: \nSuggested improvement: ',
  },
];

function getCategoryAccent(cat = '') {
  if (cat === 'Issue Report') return 'from-rose-500 to-orange-400';
  if (cat === 'Device Hardware') return 'from-amber-500 to-cyan-500';
  return 'from-sky-500 to-cyan-400';
}

export function FeedbackReportsPage({ user }) {
  const [reports, setReports] = useState([]);
  const [filterCat, setFilterCat] = useState('All');
  const [category, setCategory] = useState('Issue Report');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await dashboardClient.getFeedback();
      setReports(res.reports || []);
    } catch (err) {
      setError(err.message || 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (subject.trim().length < 3 || description.trim().length < 5) {
      setError('Please enter a descriptive subject and issue summary.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await dashboardClient.submitFeedback({
        category,
        subject: subject.trim(),
        description: description.trim(),
      });
      setSuccess(res.message);
      setSubject('');
      setDescription('');
      await loadReports();
    } catch (err) {
      setError(err.message || 'Unable to submit report.');
    } finally {
      setSubmitting(false);
    }
  }

  function applyTemplate(tpl) {
    setCategory(tpl.category);
    setSubject(tpl.subject);
    setDescription(tpl.description);
    setError('');
    setSuccess('');
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setSuccess('');
    try {
      const res = await dashboardClient.deleteFeedback(deleteTarget.id);
      setReports((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setSuccess(res.message);
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Unable to delete report.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const canDeleteReport = (rep) =>
    !user ||
    rep.userId === user.id ||
    user.role === 'admin' ||
    user.role === 'officer';

  const displayedReports =
    filterCat === 'All' ? reports : reports.filter((r) => r.category === filterCat);

  return (
    <div className="space-y-6">
      {/* Compact Maritime Diagnostics Hero Header */}
      <section
        aria-label="Feedback and Reports header"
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

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
                <MessageSquareWarning className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                <span>Field Diagnostics &amp; Feedback</span>
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-100">
                {reports.length} Report{reports.length === 1 ? '' : 's'} Logged
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white">
              Feedback &amp;{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Reports
              </span>
            </h1>
            <p className="text-sm text-sky-100/80">
              Report transponder faults, map discrepancies, or safety workflow improvements.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Submission Form Card */}
        <form
          onSubmit={handleSubmit}
          className="relative space-y-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm shadow-sky-950/[0.04] ring-2 ring-transparent transition-all duration-200 hover:border-sky-400/80 hover:shadow-lg hover:shadow-sky-900/10 hover:ring-sky-500/15 lg:col-span-5"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#061A38] via-sky-500 to-cyan-400"
          />

          <div className="border-b border-slate-100 pt-0.5 pb-3.5">
            <h2 className="font-display text-base font-bold text-slate-900">
              Submit New Report
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Logged directly to the BlueBeacon safety operations desk
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </p>
          )}
          {success && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{success}</span>
            </p>
          )}

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">Category</span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Report category">
              {CATEGORIES.map((item) => {
                const Icon = item.icon;
                const active = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setCategory(item.id)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-center text-[11px] font-semibold transition-all duration-150 ${
                      active
                        ? 'border-sky-600 bg-sky-50/80 text-sky-900 ring-2 ring-sky-500/15'
                        : 'border-slate-200 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50/50 hover:text-sky-900 hover:shadow-xs'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${active ? 'text-sky-600' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span className="leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="fb-subject" className="block text-xs font-semibold text-slate-700">
              Subject
            </label>
            <div className="relative mt-1.5">
              <FileText
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="fb-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of the report"
                className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-sky-300 focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="fb-desc" className="block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="fb-desc"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include vessel ID, sector, and observed behavior..."
              className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-sky-300 focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#051B38] via-[#073B6B] to-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-900/20 transition-all hover:-translate-y-0.5 hover:from-[#07244A] hover:to-[#0396DE] disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Submit Report</span>
          </button>
        </form>

        {/* Right: Submitted Reports Card */}
        <section
          aria-label="Submitted reports"
          className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm shadow-sky-950/[0.04] ring-2 ring-transparent transition-all duration-200 hover:border-cyan-400/80 hover:shadow-lg hover:shadow-sky-900/10 hover:ring-cyan-500/15 lg:col-span-7"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 to-sky-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pt-0.5 pb-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Submitted Reports
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Track logged transponder &amp; safety reports
              </p>
            </div>

            {reports.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Issue Report', 'Device Hardware', 'Safety Feedback'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCat(cat)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      filterCat === cat
                        ? 'bg-[#072B53] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {cat === 'Device Hardware'
                      ? 'Hardware'
                      : cat === 'Safety Feedback'
                        ? 'Safety'
                        : cat}
                  </button>
                ))}
              </div>
            ) : (
              <span className="rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-sky-700">
                0 logged
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex min-h-[260px] items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-sky-600" aria-hidden="true" />
              <span>Loading reports...</span>
            </div>
          ) : reports.length === 0 ? (
            <div className="mt-5 space-y-5">
              <div className="flex flex-col items-center rounded-xl border border-sky-100 bg-gradient-to-br from-sky-50/60 via-white to-cyan-50/40 px-6 py-7 text-center transition-all duration-200 hover:border-sky-300/80 hover:from-sky-50/90 hover:to-cyan-50/70">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-sky-200/80 bg-white text-sky-600 shadow-xs">
                  <MessageSquareWarning className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  No reports submitted yet
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                  Submitted issues, beacon diagnostics, and workflow suggestions are tracked here
                  with server-assigned reference IDs.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                  <span>Quick-Fill Templates</span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {QUICK_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.subject}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className="group rounded-xl border border-slate-200/90 bg-slate-50/50 p-3 text-left ring-2 ring-transparent transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400 hover:bg-sky-50/80 hover:shadow-md hover:shadow-sky-900/10 hover:ring-sky-500/15"
                    >
                      <p className="text-[11px] font-semibold text-sky-700">
                        {tpl.category === 'Device Hardware' ? 'Beacon Hardware' : tpl.category}
                      </p>
                      <p className="mt-1 text-xs font-medium leading-snug text-slate-800 group-hover:text-slate-950">
                        {tpl.subject}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : displayedReports.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No reports match the selected category.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {displayedReports.map((rep) => (
                <article
                  key={rep.id}
                  className="relative overflow-hidden rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-white hover:shadow-sm"
                >
                  <div
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${getCategoryAccent(
                      rep.category
                    )}`}
                  />
                  <div className="pl-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold text-cyan-200">
                          {rep.id}
                        </span>
                        <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                          {rep.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge value={rep.status} size="xs" />
                        {canDeleteReport(rep) && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(rep)}
                            aria-label={`Delete report ${rep.id}`}
                            title="Delete report"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-900">{rep.subject}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {rep.description}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3 w-3" aria-hidden="true" />
                        {rep.authorName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatDateTime(rep.createdAt)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Feedback Report?"
        message={
          deleteTarget
            ? `This will permanently remove report ${deleteTarget.id} ("${deleteTarget.subject}") from the server.`
            : ''
        }
        confirmLabel="Delete Report"
        tone="danger"
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
