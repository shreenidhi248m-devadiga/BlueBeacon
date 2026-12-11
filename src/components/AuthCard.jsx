import { useState } from 'react';
import {
  LockKeyhole,
  Loader2,
  Shield,
  Waves,
} from 'lucide-react';
import { BlueBeaconLogo } from './ui/BlueBeaconLogo';
import { SignInForm } from './SignInForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { AuthenticatedSessionView } from './AuthenticatedSessionView';

export function AuthCard({
  user,
  isCheckingSession,
  onAuthenticated,
  onSignedOut,
  onOpenLegal,
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'forgot'
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  const isAuthenticated = Boolean(user);

  const headingCopy = isAuthenticated
    ? {
        title: 'BlueBeacon Session',
        accent: 'Active',
        subtitle: 'Your maritime safety portal session is verified and active.',
      }
    : mode === 'forgot'
    ? {
        title: 'Account',
        accent: 'Recovery',
        subtitle: 'Verify your identity to restore access to your BlueBeacon account.',
      }
    : {
        title: 'Welcome',
        accent: 'Back',
        subtitle:
          'Sign in to monitor fishing vessel locations, coordinate SOS alerts, and review maritime risk analytics.',
      };

  function handleModeSwitch(nextMode) {
    setStatusNotice('');
    setMode(nextMode);
  }

  function handleSignedOut() {
    setStatusNotice('You have signed out securely.');
    setMode('signin');
    onSignedOut();
  }

  return (
    <section
      aria-label="BlueBeacon authentication"
      className="relative flex w-full flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-50 via-white to-sky-50/70 px-6 py-6 sm:px-8 sm:py-7 lg:px-10 lg:py-6"
    >
      {/* Subtle Compass Rose & Coordinate Watermark */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        fill="none"
        className="pointer-events-none absolute -top-12 -right-12 h-64 w-64 text-sky-900 opacity-[0.045]"
      >
        <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 6" />
        <circle cx="120" cy="120" r="68" stroke="currentColor" strokeWidth="1" />
        <circle cx="120" cy="120" r="36" stroke="currentColor" strokeWidth="1" />
        <path d="M120 12V228M12 120H228" stroke="currentColor" strokeWidth="1" />
        <path d="M120 34L132 108L206 120L132 132L120 206L108 132L34 120L108 108L120 34Z" stroke="currentColor" strokeWidth="1.25" />
      </svg>

      {/* Mobile / Compact Brand Header */}
      <div className="relative z-10 mb-4 flex items-center justify-between lg:hidden">
        <BlueBeaconLogo variant="dark" />
      </div>

      <div className="relative z-10 mx-auto my-auto w-full max-w-lg space-y-5">
        {/* Heading & Maritime Eyebrow */}
        <header className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-sky-700 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" aria-hidden="true" />
              BlueBeacon Identity
            </span>
            <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-sky-200/80 bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-600 shadow-xs">
              <LockKeyhole className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              <span>Encrypted Portal</span>
            </div>
          </div>

          <h2 className="font-display text-[1.75rem] leading-tight font-bold tracking-tight text-[#061A38] sm:text-[2rem]">
            {headingCopy.title}{' '}
            <span className="bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#06B6D4] bg-clip-text text-transparent">
              {headingCopy.accent}
            </span>
          </h2>
          <p className="text-sm leading-relaxed text-slate-600/90">
            {headingCopy.subtitle}
          </p>
        </header>

        {statusNotice && !isAuthenticated && (
          <div
            role="status"
            className="rounded-xl border border-sky-200 bg-sky-50/90 px-3.5 py-2.5 text-xs font-medium text-sky-900"
          >
            {statusNotice}
          </div>
        )}

        {/* Elevated Glassmorphic Portal Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-xl shadow-sky-950/[0.06] ring-1 ring-slate-900/[0.02] backdrop-blur-xs">
          {/* Luminous Ocean Accent Strip */}
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#061A38] via-cyan-500 to-sky-500"
          />

          <div className="p-5 sm:p-6">
            {isCheckingSession ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-500">
                <Loader2 className="h-6 w-6 animate-spin text-sky-600" aria-hidden="true" />
                <p className="text-sm font-medium">Checking session status...</p>
              </div>
            ) : isAuthenticated ? (
              <AuthenticatedSessionView user={user} onSignedOut={handleSignedOut} />
            ) : (
              <>
                {mode === 'signin' && (
                  <SignInForm
                    onSuccess={(authenticatedUser) => {
                      setStatusNotice('');
                      onAuthenticated(authenticatedUser);
                    }}
                    onForgotPassword={(prefillEmail) => {
                      setStatusNotice('');
                      setRecoveryEmail(prefillEmail || '');
                      setMode('forgot');
                    }}
                  />
                )}

                {mode === 'forgot' && (
                  <ForgotPasswordForm
                    initialEmail={recoveryEmail}
                    onBackToSignIn={() => handleModeSwitch('signin')}
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* Subtle Security Reassurance Strip */}
        {!isAuthenticated && !isCheckingSession && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              Server-verified credentials &amp; role permissions
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Waves className="h-3.5 w-3.5 text-cyan-600" aria-hidden="true" />
              HttpOnly Session Protection
            </span>
          </div>
        )}
      </div>

      {/* Minimalist Legal & Support Footer */}
      <footer className="relative z-10 mx-auto mt-4 flex w-full max-w-lg flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3.5 text-xs text-slate-400">
        <span>© {new Date().getFullYear()} BlueBeacon Maritime Systems</span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="text-slate-500 transition-colors hover:text-slate-800 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            Terms of Service
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="text-slate-500 transition-colors hover:text-slate-800 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            Privacy Policy
          </button>
        </div>
      </footer>
    </section>
  );
}
