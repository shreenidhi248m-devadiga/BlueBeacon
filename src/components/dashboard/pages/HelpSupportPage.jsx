import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, PhoneCall, Radio, ShieldCheck } from 'lucide-react';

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
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Help &amp; Support
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Operational guidance, emergency beacon protocols, and frequently asked questions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <Radio className="h-5 w-5 text-sky-600" aria-hidden="true" />
          <h2 className="mt-3 font-display text-sm font-bold text-slate-900">
            Beacon Status Guide
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Online indicates packets received within threshold. Delayed flags missed
            heartbeats; Alerting indicates an active distress transmission.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <PhoneCall className="h-5 w-5 text-rose-600" aria-hidden="true" />
          <h2 className="mt-3 font-display text-sm font-bold text-slate-900">
            VHF Channel 16 Protocol
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            BlueBeacon supplements mandatory maritime VHF DSC and EPIRB gear. Always hail
            Coast Guard on VHF Ch 16 during life-threatening emergencies.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 font-display text-sm font-bold text-slate-900">
            Need Technical Assistance?
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Report hardware or mapping issues directly to the operations engineering team.
          </p>
          <Link
            to="/feedback"
            className="mt-3 inline-block text-xs font-semibold text-sky-700 hover:text-sky-900"
          >
            Open Feedback &amp; Reports →
          </Link>
        </div>
      </div>

      {/* FAQ Accordion */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-sky-600" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {FAQS.map((item, idx) => {
            const open = openIndex === idx;
            return (
              <div key={item.q} className="py-3">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenIndex(open ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold text-slate-900 hover:text-sky-800"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      open ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {open && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
