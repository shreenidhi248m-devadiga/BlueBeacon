import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCheck,
  Clock,
  Loader2,
  Radio,
  ShieldCheck,
  Waves,
} from 'lucide-react';
import { dashboardClient } from '../../../services/dashboardClient';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
import { formatDateTime } from '../ui/formatters';

function getNotificationTheme(item) {
  const severity = String(item.severity || 'info').toLowerCase();
  const category = String(item.category || 'system').toLowerCase();

  let Icon = Waves;
  if (category === 'sos') Icon = AlertTriangle;
  else if (category === 'telemetry') Icon = Radio;
  else if (category === 'admin') Icon = ShieldCheck;

  if (severity === 'critical') {
    return {
      Icon,
      accentBar: 'from-rose-500 to-orange-500',
      iconBox: 'border-rose-200/80 bg-gradient-to-br from-rose-50 to-rose-100/80 text-rose-600',
      unreadCard: 'border-rose-200/90 bg-gradient-to-r from-rose-50/45 via-white to-white shadow-rose-950/[0.04]',
      hover: 'hover:border-rose-300 hover:shadow-md hover:shadow-rose-900/10',
    };
  }

  if (severity === 'warning') {
    return {
      Icon,
      accentBar: 'from-amber-500 to-orange-400',
      iconBox: 'border-amber-200/80 bg-gradient-to-br from-amber-50 to-amber-100/80 text-amber-600',
      unreadCard: 'border-amber-200/90 bg-gradient-to-r from-amber-50/45 via-white to-white shadow-amber-950/[0.04]',
      hover: 'hover:border-amber-300 hover:shadow-md hover:shadow-amber-900/10',
    };
  }

  return {
    Icon,
    accentBar: 'from-sky-500 to-cyan-400',
    iconBox: 'border-sky-200/80 bg-gradient-to-br from-sky-50 to-cyan-50 text-sky-700',
    unreadCard: 'border-sky-200/90 bg-gradient-to-r from-sky-50/55 via-white to-white shadow-sky-950/[0.05]',
    hover: 'hover:border-sky-300 hover:shadow-md hover:shadow-sky-900/10',
  };
}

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

  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayed =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="space-y-6">
      {/* Maritime Dispatch Header Banner */}
      <section
        aria-label="Notifications header"
        className="relative overflow-hidden rounded-2xl border border-[#0D3B6E]/60 bg-gradient-to-br from-[#051833] via-[#092C5C] to-[#0369A1] p-6 text-white shadow-lg shadow-sky-950/15"
      >
        {/* Subtle Radar Rings Watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none absolute -top-14 -right-10 h-60 w-60 text-cyan-300 opacity-[0.09]"
        >
          <circle cx="120" cy="120" r="92" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="120" cy="120" r="62" stroke="currentColor" strokeWidth="1" />
          <circle cx="120" cy="120" r="32" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  unreadCount > 0 ? 'animate-pulse bg-cyan-400' : 'bg-emerald-400'
                }`}
                aria-hidden="true"
              />
              <span>
                {unreadCount > 0
                  ? `${unreadCount} Unread Advisory`
                  : 'All Advisories Reviewed'}
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">
              Beacon{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Notifications
              </span>
            </h1>
            <p className="text-sm text-sky-100/85">
              Role-scoped system updates, telemetry advisories, and distress alerts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-xs">
              {[
                { id: 'all', label: `All (${notifications.length})` },
                { id: 'unread', label: `Unread (${unreadCount})` },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    filter === opt.id
                      ? 'bg-white text-[#061A38] shadow-xs'
                      : 'text-sky-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                handleMarkRead(notifications.filter((n) => !n.read).map((n) => n.id))
              }
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CheckCheck className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span>Mark All Read</span>
            </button>
          </div>
        </div>
      </section>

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
        <div className="space-y-3.5">
          {displayed.map((item) => {
            const theme = getNotificationTheme(item);
            const CategoryIcon = theme.Icon;

            return (
              <article
                key={item.id}
                className={`group relative overflow-hidden rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 sm:p-5 ${
                  item.read
                    ? 'border-slate-200/85 bg-white/95 shadow-slate-900/[0.03]'
                    : theme.unreadCard
                } ${theme.hover}`}
              >
                {/* Left Severity Accent Strip */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b ${theme.accentBar} ${
                    item.read ? 'opacity-35' : 'opacity-100'
                  }`}
                />

                <div className="flex flex-col justify-between gap-4 pl-2 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${theme.iconBox}`}
                    >
                      <CategoryIcon className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {!item.read && (
                          <span
                            className="h-2 w-2 rounded-full bg-sky-600 ring-4 ring-sky-100"
                            aria-label="Unread"
                          />
                        )}
                        <h2 className="font-display text-[15px] font-bold text-slate-900">
                          {item.title}
                        </h2>
                        <StatusBadge value={item.severity} size="xs" />
                        <StatusBadge
                          value={item.dataOrigin === 'live' ? 'Live' : 'Demonstration'}
                          size="xs"
                        />
                        {item.category && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                            {item.category}
                          </span>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed text-slate-600">
                        {item.message}
                      </p>

                      <p className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{formatDateTime(item.timestamp)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center pl-13 sm:pl-0">
                    {!item.read ? (
                      <button
                        type="button"
                        onClick={() => handleMarkRead([item.id])}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-xs font-semibold text-sky-800 shadow-xs transition-all hover:border-sky-400 hover:bg-sky-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark Read</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500">
                        <CheckCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>Read</span>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
