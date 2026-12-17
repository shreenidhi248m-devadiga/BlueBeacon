import { Info } from 'lucide-react';

export function DemoBanner({
  title = 'Demonstration Telemetry Mode',
  message = 'Simulated vessel positions, alert counts, and model outputs are clearly labeled as demonstration data until live AIS/beacon hardware streams are connected.',
}) {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-2xl border border-cyan-200/80 bg-gradient-to-r from-cyan-50/90 via-sky-50/70 to-white px-4 py-3 text-xs text-slate-700 shadow-xs"
    >
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700">
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </div>
      <p className="leading-relaxed">
        <strong className="font-semibold text-slate-900">{title}:</strong> {message}
      </p>
    </div>
  );
}
