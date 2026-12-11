import { useEffect, useRef } from 'react';
import { X, ShieldCheck, FileText } from 'lucide-react';

const LEGAL_CONTENT = {
  terms: {
    title: 'Terms of Service',
    updated: 'Effective December 2026',
    icon: FileText,
    sections: [
      {
        heading: '1. Authorized Maritime Safety Use',
        body: 'BlueBeacon provides vessel location tracking, SOS distress routing, and maritime risk analytics to support offshore safety. BlueBeacon complements—and does not replace—mandatory international VHF, EPIRB, or coast guard emergency equipment.',
      },
      {
        heading: '2. Account Roles & Verification',
        body: 'Fisherman / Boat Owner accounts access telemetry and SOS history for their registered vessels. Rescue / Monitoring Officer registrations require explicit verification and approval by an authorized BlueBeacon Administrator before accessing sector monitoring tools.',
      },
      {
        heading: '3. Acceptable Conduct & Security',
        body: 'Users must safeguard their credentials, report suspected unauthorized access immediately, and refrain from transmitting false distress alerts or attempting to bypass role-based access controls.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    icon: ShieldCheck,
    sections: [
      {
        heading: '1. Vessel & Identity Information',
        body: 'We collect account identification details, vessel registration identifiers, and GPS/AIS telemetry solely to deliver marine safety monitoring, emergency response coordination, and maritime risk alerts.',
      },
      {
        heading: '2. Credential & Session Protection',
        body: 'Passwords are salted and hashed server-side using cryptographic key derivation (scrypt) and are never stored in plaintext. Authenticated sessions use HttpOnly, SameSite cookies verified on the server.',
      },
      {
        heading: '3. Emergency Disclosure',
        body: 'During an active SOS alert, vessel coordinates and owner contact details may be shared with authorized Rescue / Monitoring Officers and maritime rescue coordination centers to expedite life-saving response.',
      },
    ],
  },
};

export function LegalModal({ documentType, onClose }) {
  const closeButtonRef = useRef(null);
  const content = documentType ? LEGAL_CONTENT[documentType] : null;

  useEffect(() => {
    if (!content) return undefined;

    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [content, onClose]);

  if (!content) return null;

  const Icon = content.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-950/20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="legal-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                {content.title}
              </h2>
              <p className="text-xs text-slate-500">{content.updated}</p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${content.title}`}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 max-h-[60vh] space-y-4 overflow-y-auto pr-1 text-sm leading-relaxed text-slate-600">
          {content.sections.map((section) => (
            <section key={section.heading} className="space-y-1">
              <h3 className="font-semibold text-slate-900">{section.heading}</h3>
              <p>{section.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
