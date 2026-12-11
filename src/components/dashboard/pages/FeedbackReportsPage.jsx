import { useCallback, useEffect, useState } from 'react';
import { MessageSquareWarning, Send, Loader2 } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
import { formatDateTime } from '../ui/formatters';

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
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Feedback &amp; Reports
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Report transponder faults, map discrepancies, or safety workflow improvements.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5"
        >
          <h2 className="font-display text-base font-bold text-slate-900">
            Submit New Report
          </h2>

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              {success}
            </p>
          )}

          <div>
            <label htmlFor="fb-category" className="block text-xs font-semibold text-slate-700">
              Category
            </label>
            <select
              id="fb-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
            >
              <option value="Issue Report">Issue Report</option>
              <option value="Device Hardware">Device / Beacon Hardware</option>
              <option value="Safety Feedback">Safety &amp; UX Feedback</option>
            </select>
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
              className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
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
              className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#072B53] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A3A70] disabled:opacity-60"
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
        <div className="space-y-3 lg:col-span-7">
          <h2 className="font-display text-base font-bold text-slate-900">
            Submitted Reports
          </h2>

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
                  className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-700">
                        {rep.id}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {rep.category}
                      </span>
                    </div>
                    <StatusBadge value={rep.status} size="xs" />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900">{rep.subject}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {rep.description}
                  </p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    Submitted by {rep.authorName} • {formatDateTime(rep.createdAt)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
