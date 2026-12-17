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
    sky: 'bg-gradient-to-br from-sky-50 to-sky-100/80 text-sky-700 border-sky-200/80',
    cyan: 'bg-gradient-to-br from-cyan-50 to-cyan-100/80 text-cyan-700 border-cyan-200/80',
    emerald: 'bg-gradient-to-br from-emerald-50 to-emerald-100/80 text-emerald-700 border-emerald-200/80',
    amber: 'bg-gradient-to-br from-amber-50 to-amber-100/80 text-amber-700 border-amber-200/80',
    rose: 'bg-gradient-to-br from-rose-50 to-rose-100/80 text-rose-700 border-rose-200/80',
  };

  const topAccentBar = {
    sky: 'from-sky-500 to-cyan-400',
    cyan: 'from-cyan-500 to-sky-400',
    emerald: 'from-emerald-500 to-teal-400',
    amber: 'from-amber-500 to-orange-400',
    rose: 'from-rose-500 to-pink-500',
  };

  const indicatorDot = {
    sky: 'bg-sky-500',
    cyan: 'bg-cyan-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
  };

  const cardHoverStyles = {
    sky: 'hover:border-sky-400/80 hover:bg-sky-50/35 hover:ring-sky-500/15 hover:shadow-sky-900/10',
    cyan: 'hover:border-cyan-400/80 hover:bg-cyan-50/35 hover:ring-cyan-500/15 hover:shadow-cyan-900/10',
    emerald:
      'hover:border-emerald-400/80 hover:bg-emerald-50/35 hover:ring-emerald-500/15 hover:shadow-emerald-900/10',
    amber:
      'hover:border-amber-400/80 hover:bg-amber-50/35 hover:ring-amber-500/15 hover:shadow-amber-900/10',
    rose: 'hover:border-rose-400/80 hover:bg-rose-50/35 hover:ring-rose-500/15 hover:shadow-rose-900/10',
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm shadow-slate-900/[0.03] ring-2 ring-transparent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
        cardHoverStyles[indicatorTone] || cardHoverStyles.sky
      }`}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-85 transition-opacity duration-200 group-hover:opacity-100 ${
          topAccentBar[indicatorTone] || topAccentBar.sky
        }`}
      />
      <div className="flex items-start justify-between gap-3 pt-0.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase transition-colors duration-200 group-hover:text-slate-700">
              {title}
            </p>
            {isDemo && (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 transition-colors duration-200 group-hover:bg-white/90 group-hover:text-slate-700">
                Demo
              </span>
            )}
          </div>
          <p className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.7rem]">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${
            toneStyles[indicatorTone] || toneStyles.sky
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 transition-colors duration-200 group-hover:border-slate-200/80">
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
