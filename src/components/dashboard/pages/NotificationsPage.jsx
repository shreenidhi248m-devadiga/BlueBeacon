import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
import { formatDateTime } from '../ui/formatters';

export function NotificationsPage({ onNotificationsChanged }) {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardClient.getNotifications();
      setNotifications(res.notifications || []);
      onNotificationsChanged?.(res.unreadCount ?? 0);
    } catch (err) {
      setError(err.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [onNotificationsChanged]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function handleMarkRead(ids) {
    if (!ids.length) return;
    await dashboardClient.markNotificationsRead(ids);
    const next = notifications.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n));
    setNotifications(next);
    onNotificationsChanged?.(next.filter((n) => !n.read).length);
  }

  const displayed =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Role-scoped system updates, telemetry advisories, and distress alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            {['all', 'unread'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFilter(opt)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize ${
                  filter === opt
                    ? 'bg-[#072B53] text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              handleMarkRead(notifications.filter((n) => !n.read).map((n) => n.id))
            }
            disabled={notifications.every((n) => n.read)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <CheckCheck className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
            <span>Mark All Read</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[220px] items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" aria-hidden="true" />
          <span>Loading notifications...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'unread' ? 'All caught up' : 'No notifications'}
          description={
            filter === 'unread'
              ? 'You have no unread alerts or system updates.'
              : 'System updates will appear here.'
          }
        />
      ) : (
        <div className="space-y-3">
          {displayed.map((item) => (
            <article
              key={item.id}
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center ${
                item.read
                  ? 'border-slate-200/80 bg-white'
                  : 'border-sky-200 bg-sky-50/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {!item.read && (
                    <span className="h-2 w-2 rounded-full bg-sky-600" aria-label="Unread" />
                  )}
                  <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                  <StatusBadge value={item.severity} size="xs" />
                  <StatusBadge value={item.dataOrigin === 'live' ? 'Live' : 'Demonstration'} size="xs" />
                </div>
                <p className="text-xs leading-relaxed text-slate-600">{item.message}</p>
                <p className="text-[11px] text-slate-400">{formatDateTime(item.timestamp)}</p>
              </div>

              {!item.read && (
                <button
                  type="button"
                  onClick={() => handleMarkRead([item.id])}
                  className="shrink-0 self-start rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:self-center"
                >
                  Mark Read
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
