import { Info } from 'lucide-react';

export function DemoBanner({
  title = 'Demonstration Telemetry Mode',
  message = 'Simulated vessel positions, alert counts, and model outputs are clearly labeled as demonstration data until live AIS/beacon hardware streams are connected.',
}) {
  return (
    <div
      role="note"
      className="flex items-start gap-2.5 rounded-xl border border-cyan-200/80 bg-cyan-50/60 px-3.5 py-2.5 text-xs text-slate-700"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" aria-hidden="true" />
      <p className="leading-relaxed">
        <strong className="font-semibold text-slate-900">{title}:</strong> {message}
      </p>
    </div>
  );
}
