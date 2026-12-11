export function StatusBadge({ value, size = 'sm' }) {
  const normalized = String(value || '').toLowerCase();

  let classes = 'border-slate-200 bg-slate-100 text-slate-700';
  let dotClass = 'bg-slate-400';

  if (['online', 'normal', 'resolved', 'active_user', 'submitted'].includes(normalized)) {
    classes = 'border-emerald-200 bg-emerald-50 text-emerald-800';
    dotClass = 'bg-emerald-500';
  } else if (['acknowledged', 'dispatched', 'moderate', 'info'].includes(normalized)) {
    classes = 'border-sky-200 bg-sky-50 text-sky-800';
    dotClass = 'bg-sky-500';
  } else if (['delayed', 'elevated', 'watch', 'high', 'medium', 'warning', 'pending_approval'].includes(normalized)) {
    classes = 'border-amber-200 bg-amber-50 text-amber-800';
    dotClass = 'bg-amber-500';
  } else if (['active', 'alerting', 'sos active', 'critical', 'suspended'].includes(normalized)) {
    classes = 'border-rose-200 bg-rose-50 text-rose-800';
    dotClass = 'bg-rose-500';
  } else if (normalized === 'demonstration') {
    classes = 'border-cyan-200 bg-cyan-50/80 text-cyan-800';
    dotClass = 'bg-cyan-500';
  } else if (normalized === 'live') {
    classes = 'border-indigo-200 bg-indigo-50 text-indigo-800';
    dotClass = 'bg-indigo-500';
  }

  const sizeClasses =
    size === 'xs'
      ? 'px-2 py-0.5 text-[11px]'
      : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${classes} ${sizeClasses}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      <span>{value}</span>
    </span>
  );
}
