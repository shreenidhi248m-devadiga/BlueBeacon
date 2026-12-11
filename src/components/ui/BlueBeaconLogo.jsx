export function BlueBeaconLogo({ variant = 'light', className = '' }) {
  const isLightOnDark = variant === 'light';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl border shadow-sm ${
          isLightOnDark
            ? 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300 shadow-cyan-950/40'
            : 'border-sky-200 bg-sky-50 text-sky-700 shadow-sky-900/5'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-6 w-6"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer signal arcs */}
          <path
            d="M7.5 11.5C9.5 8.5 12.6 7 16 7C19.4 7 22.5 8.5 24.5 11.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeOpacity="0.55"
          />
          <path
            d="M10.5 14C11.8 12.1 13.8 11 16 11C18.2 11 20.2 12.1 21.5 14"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          {/* Beacon core */}
          <circle cx="16" cy="17.5" r="2.75" fill="currentColor" />
          {/* Horizon wave */}
          <path
            d="M6 23.5C8.5 22 11 22 13.5 23.5C16 25 18.5 25 21 23.5C22.8 22.4 24.5 22.2 26 23"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col">
        <span
          className={`font-display text-lg font-bold tracking-tight ${
            isLightOnDark ? 'text-white' : 'text-slate-900'
          }`}
        >
          Blue<span className={isLightOnDark ? 'text-cyan-300' : 'text-sky-600'}>Beacon</span>
        </span>
        <span
          className={`text-[11px] font-medium tracking-wider uppercase ${
            isLightOnDark ? 'text-slate-300/80' : 'text-slate-500'
          }`}
        >
          Marine Safety
        </span>
      </div>
    </div>
  );
}
