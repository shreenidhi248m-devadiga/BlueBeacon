export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  indicatorText,
  indicatorTone = 'sky',
  isDemo = false,
}) {
  const toneStyles = {
    sky: 'bg-sky-50 text-sky-700 border-sky-200/70',
    cyan: 'bg-cyan-50 text-cyan-700 border-cyan-200/70',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    amber: 'bg-amber-50 text-amber-700 border-amber-200/70',
    rose: 'bg-rose-50 text-rose-700 border-rose-200/70',
  };

  const indicatorDot = {
    sky: 'bg-sky-500',
    cyan: 'bg-cyan-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-150 hover:border-slate-300/90 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {title}
            </p>
            {isDemo && (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                Demo
              </span>
            )}
          </div>
          <p className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.7rem]">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
            toneStyles[indicatorTone] || toneStyles.sky
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">{description}</p>
        {indicatorText && (
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-700">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                indicatorDot[indicatorTone] || indicatorDot.sky
              }`}
              aria-hidden="true"
            />
            {indicatorText}
          </span>
        )}
      </div>
    </div>
  );
}
