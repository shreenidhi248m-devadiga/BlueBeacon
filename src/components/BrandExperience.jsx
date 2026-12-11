import { Radio, ShieldCheck, Navigation } from 'lucide-react';
import { BlueBeaconLogo } from './ui/BlueBeaconLogo';

export function BrandExperience() {
  return (
    <section
      aria-label="BlueBeacon maritime safety platform overview"
      className="relative flex w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#051226] via-[#092140] to-[#0A365C] px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-12 lg:py-12"
    >
      {/* Subtle nautical coordinate grid & atmospheric radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56, 189, 248, 0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.16) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl"
      />

      {/* Top Brand Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <BlueBeaconLogo variant="light" />

        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-slate-900/45 px-3 py-1.5 text-xs font-medium text-cyan-200 backdrop-blur-md">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
          </span>
          <span>Coastal Watch Active</span>
        </div>
      </div>

      {/* Main Copy + Ocean Radar Visualization */}
      <div className="relative z-10 my-8 space-y-8 lg:my-auto lg:py-8">
        <div className="max-w-lg space-y-4">
          <p className="font-mono text-xs font-medium tracking-widest text-cyan-300/90 uppercase">
            Smart Marine Safety &amp; Tracking
          </p>
          <h1 className="font-display text-3xl leading-[1.12] font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
            Every Signal Matters at Sea.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Monitor offshore fishing vessel locations, coordinate rapid SOS distress
            responses, and assess maritime weather and corridor risks from one unified
            safety platform.
          </p>
        </div>

        {/* Ocean Radar & Navigation Signals Visual */}
        <div
          aria-hidden="true"
          className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-950/35 p-5 shadow-2xl shadow-slate-950/50 backdrop-blur-md"
        >
          <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-cyan-200/80">
            <span>SECTOR 04 // ARABIAN SEA</span>
            <span>RANGE 36 NM</span>
          </div>

          <div className="relative flex items-center justify-center py-2">
            <svg
              viewBox="0 0 360 220"
              className="h-48 w-full sm:h-52"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <radialGradient id="radarGlow" cx="50%" cy="55%" r="55%">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.22" />
                  <stop offset="70%" stopColor="#0284C7" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#061326" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="sweepGrad" x1="180" y1="120" x2="290" y2="45" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="waveLine" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
                  <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Soft ambient radar backdrop */}
              <circle cx="180" cy="120" r="102" fill="url(#radarGlow)" />

              {/* Concentric distance rings */}
              <circle cx="180" cy="120" r="96" stroke="#38BDF8" strokeOpacity="0.2" strokeDasharray="3 4" />
              <circle cx="180" cy="120" r="66" stroke="#38BDF8" strokeOpacity="0.25" />
              <circle cx="180" cy="120" r="36" stroke="#22D3EE" strokeOpacity="0.32" />

              {/* Crosshair axes */}
              <line x1="76" y1="120" x2="284" y2="120" stroke="#38BDF8" strokeOpacity="0.16" />
              <line x1="180" y1="16" x2="180" y2="212" stroke="#38BDF8" strokeOpacity="0.16" />

              {/* Animated radar sweep cone */}
              <g className="animate-radar-sweep" style={{ transformOrigin: '180px 120px' }}>
                <path
                  d="M180 120 L180 24 A96 96 0 0 1 263 72 Z"
                  fill="url(#sweepGrad)"
                />
                <line
                  x1="180"
                  y1="120"
                  x2="180"
                  y2="24"
                  stroke="#22D3EE"
                  strokeOpacity="0.65"
                  strokeWidth="1.5"
                />
              </g>

              {/* Ocean contour waves */}
              <g className="animate-wave-drift">
                <path
                  d="M-20 184 Q 45 170 110 184 T 240 184 T 380 184"
                  stroke="url(#waveLine)"
                  strokeWidth="1.5"
                />
                <path
                  d="M-10 198 Q 60 186 130 198 T 270 198 T 390 198"
                  stroke="url(#waveLine)"
                  strokeOpacity="0.55"
                  strokeWidth="1.25"
                />
              </g>

              {/* Vessel Marker 1 (Primary active beacon) */}
              <g transform="translate(232, 76)">
                <circle r="10" stroke="#22D3EE" strokeWidth="1.5" className="animate-beacon-pulse" />
                <circle r="5" fill="#22D3EE" fillOpacity="0.25" />
                <circle r="3.2" fill="#67E8F9" />
              </g>

              {/* Vessel Marker 2 */}
              <g transform="translate(122, 92)">
                <circle r="9" stroke="#38BDF8" strokeWidth="1.25" className="animate-beacon-pulse-delayed" />
                <circle r="3" fill="#38BDF8" />
              </g>

              {/* Vessel Marker 3 */}
              <g transform="translate(152, 152)">
                <circle r="2.8" fill="#BAE6FD" fillOpacity="0.9" />
              </g>

              {/* Central Coast Station Beacon */}
              <circle cx="180" cy="120" r="4.5" fill="#FFFFFF" />
              <circle cx="180" cy="120" r="8" stroke="#22D3EE" strokeOpacity="0.6" strokeWidth="1.2" />
            </svg>

            {/* Floating Vessel Telemetry Pill */}
            <div className="animate-float-gentle absolute top-3 right-2 rounded-lg border border-cyan-400/30 bg-slate-900/80 px-2.5 py-1.5 backdrop-blur-md">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="font-mono text-[10px] font-medium text-white">
                  FV-104 • 12.91°N 74.85°E
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[9px] text-cyan-200/75">
                Beacon Signal Nominal
              </p>
            </div>

            <div className="absolute bottom-3 left-2 rounded-lg border border-white/10 bg-slate-900/75 px-2.5 py-1.5 backdrop-blur-md">
              <p className="font-mono text-[10px] text-slate-200">
                AIS Sync <span className="text-cyan-300">99.94%</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Trust & Security Highlights */}
      <div className="relative z-10 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/8 text-cyan-300">
            <Navigation className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Vessel Telemetry</p>
            <p className="text-[11px] text-slate-300/80">Last-known GPS &amp; route</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/8 text-cyan-300">
            <Radio className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">SOS Routing</p>
            <p className="text-[11px] text-slate-300/80">Instant officer dispatch</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/8 text-cyan-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Server-Verified RBAC</p>
            <p className="text-[11px] text-slate-300/80">Strict role isolation</p>
          </div>
        </div>
      </div>
    </section>
  );
}
