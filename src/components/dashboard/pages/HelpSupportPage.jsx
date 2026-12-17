import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  LifeBuoy,
  PhoneCall,
  Radio,
  ShieldCheck,
} from 'lucide-react';

const FAQS = [
  {
    q: 'How do I distinguish demonstration telemetry from live vessel records?',
    a: 'Every vessel, alert, and analytics panel displays a "Live" or "Demonstration" badge. Vessels registered in Boat Management and SOS alerts logged in the SOS Emergency Center are persisted to the backend and tagged as Live.',
  },
  {
    q: 'Why can a Boat Owner not change an SOS alert status to Resolved?',
    a: 'For maritime safety governance, only verified Rescue / Monitoring Officers and Administrators can transition an SOS response status (Acknowledged, Dispatched, Resolved). This permission is enforced on the server.',
  },
  {
    q: 'How should AI Risk Insights be used during operations?',
    a: 'AI Risk Insights provide decision-support context with transparent contributing factors and limitations. Always cross-check official coast guard advisories and VHF marine weather bulletins before operational decisions.',
  },
  {
    q: 'What does "Delayed" communication status mean?',
    a: 'A vessel is marked Delayed when its BlueBeacon AIS/GPS transponder misses its configured heartbeat window. Check signal strength and battery level in Boat Management.',
  },
];

export function HelpSupportPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="space-y-6">
      {/* Maritime Support Hero Header */}
      <section
        aria-label="Help and Support header"
        className="relative overflow-hidden rounded-2xl border border-[#0D3B6E]/60 bg-gradient-to-br from-[#051833] via-[#092C5C] to-[#0369A1] p-6 text-white shadow-lg shadow-sky-950/15"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          fill="none"
          className="pointer-events-none absolute -top-14 -right-10 h-60 w-60 text-cyan-300 opacity-[0.09]"
        >
          <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="120" cy="120" r="64" stroke="currentColor" strokeWidth="1" />
          <circle cx="120" cy="120" r="32" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-xs">
              <LifeBuoy className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span>Operational Guidance &amp; Protocols</span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">
              Help &amp;{' '}
              <span className="bg-gradient-to-r from-cyan-300 to-sky-200 bg-clip-text text-transparent">
                Support
              </span>
            </h1>
            <p className="text-sm text-sky-100/85">
              Operational guidance, emergency beacon protocols, and frequently asked questions.
            </p>
          </div>

          <Link
            to="/feedback"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 sm:self-center"
          >
            <span>Submit Issue Report</span>
            <ArrowRight className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Protocol & Support Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm shadow-sky-950/[0.04] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-lg hover:shadow-sky-900/10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 to-cyan-400"
          />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200/80 bg-gradient-to-br from-sky-50 to-cyan-50 text-sky-700 transition-transform duration-200 group-hover:scale-105">
            <Radio className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3.5 font-display text-sm font-bold text-slate-900">
            Beacon Status Guide
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Online indicates packets received within threshold. Delayed flags missed
            heartbeats; Alerting indicates an active distress transmission.
          </p>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm shadow-sky-950/[0.04] transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-lg hover:shadow-rose-900/10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 to-orange-400"
          />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200/80 bg-gradient-to-br from-rose-50 to-rose-100/80 text-rose-600 transition-transform duration-200 group-hover:scale-105">
            <PhoneCall className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3.5 font-display text-sm font-bold text-slate-900">
            VHF Channel 16 Protocol
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            BlueBeacon supplements mandatory maritime VHF DSC and EPIRB gear. Always hail
            Coast Guard on VHF Ch 16 during life-threatening emergencies.
          </p>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm shadow-sky-950/[0.04] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400"
          />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-emerald-100/80 text-emerald-700 transition-transform duration-200 group-hover:scale-105">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3.5 font-display text-sm font-bold text-slate-900">
            Need Technical Assistance?
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Report hardware or mapping issues directly to the operations engineering team.
          </p>
          <Link
            to="/feedback"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 transition-colors hover:text-sky-900"
          >
            <span>Open Feedback &amp; Reports</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* FAQ Accordion */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm shadow-sky-950/[0.04]">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#061A38] via-sky-500 to-cyan-400"
        />

        <div className="mb-4 flex items-center gap-2.5 pt-0.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-sky-600">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-2">
          {FAQS.map((item, idx) => {
            const open = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`rounded-xl border transition-colors ${
                  open
                    ? 'border-sky-200 bg-sky-50/40'
                    : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/60'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenIndex(open ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:text-sky-800"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                      open ? 'rotate-180 text-sky-600' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {open && (
                  <p className="px-4 pb-3.5 text-xs leading-relaxed text-slate-600">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
