import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Loader2,
  MessageSquareWarning,
  Radio,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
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

function getCategoryAccent(cat = '') {
  if (cat === 'Issue Report') return 'from-rose-500 to-orange-400';
  if (cat === 'Device Hardware') return 'from-amber-500 to-cyan-500';
  return 'from-sky-500 to-cyan-400';
}

export function FeedbackReportsPage() {
  const [reports, setReports] = useState([]);
  const [category, setCategory] = useState('Issue Report');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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

  return (
    <div className="space-y-6">
      {/* Maritime Diagnostics & Feedback Hero Header */}
      <section
        aria-label="Feedback and Reports header"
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
                <MessageSquareWarning className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>Field Diagnostics &amp; Feedback</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-sky-100">
                <span>{reports.length} Report{reports.length === 1 ? '' : 's'} Logged</span>
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">
              Feedback &amp;{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Reports
              </span>
            </h1>
            <p className="text-sm text-sky-100/85">
              Report transponder faults, map discrepancies, or safety workflow improvements.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="relative self-start space-y-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm shadow-sky-950/[0.04] lg:col-span-5"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#061A38] via-sky-500 to-cyan-400"
          />

          <div className="pt-0.5">
            <h2 className="font-display text-base font-bold text-slate-900">
              Submit New Report
            </h2>
            <p className="text-xs text-slate-500">
              Logged directly to the BlueBeacon safety operations desk
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              {success}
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
                    className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-center text-[11px] font-semibold transition-all ${
                      active
                        ? 'border-sky-600 bg-sky-50/80 text-sky-900 ring-2 ring-sky-500/15'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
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
            <input
              id="fb-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of the report"
              className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
            />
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
              className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-500/15 focus:outline-none"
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

        {/* Submitted Reports List */}
        <div className="space-y-3.5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Submitted Reports
              </h2>
              <p className="text-xs text-slate-500">
                Track logged transponder &amp; safety reports
              </p>
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-600">
              {reports.length}
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-[200px] items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-sky-600" aria-hidden="true" />
              <span>Loading reports...</span>
            </div>
          ) : reports.length === 0 ? (
            <EmptyState
              icon={MessageSquareWarning}
              title="No reports submitted yet"
              description="Reports you submit will be logged on the server and appear here."
            />
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <article
                  key={rep.id}
                  className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm shadow-sky-950/[0.04] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
                >
                  <div
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b ${getCategoryAccent(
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
                      <StatusBadge value={rep.status} size="xs" />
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
        </div>
      </div>
    </div>
  );
}
