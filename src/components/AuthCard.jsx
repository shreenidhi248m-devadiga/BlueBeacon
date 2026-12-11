import { useState } from 'react';
import { LockKeyhole, Loader2 } from 'lucide-react';
import { BlueBeaconLogo } from './ui/BlueBeaconLogo';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { AuthenticatedSessionView } from './AuthenticatedSessionView';

export function AuthCard({
  user,
  isCheckingSession,
  onAuthenticated,
  onSignedOut,
  onOpenLegal,
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  const isAuthenticated = Boolean(user);

  const headingCopy = isAuthenticated
    ? {
        title: 'BlueBeacon Session Active',
        subtitle: 'Your maritime safety portal session is verified and active.',
      }
    : mode === 'signup'
    ? {
        title: 'Create Your Account',
        subtitle:
          'Register your vessel or request Rescue Officer access to the BlueBeacon safety network.',
      }
    : mode === 'forgot'
    ? {
        title: 'Account Recovery',
        subtitle: 'Verify your identity to restore access to your BlueBeacon account.',
      }
    : {
        title: 'Welcome Back',
        subtitle:
          'Sign in to access vessel tracking, emergency SOS alerts, and maritime risk analytics.',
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
      className="flex w-full flex-1 flex-col justify-between bg-white px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12"
    >
      {/* Mobile / Compact Brand Header */}
      <div className="mb-6 flex items-center justify-between lg:hidden">
        <BlueBeaconLogo variant="dark" />
      </div>

      <div className="mx-auto my-auto w-full max-w-md space-y-6">
        {/* Heading & Supporting Copy */}
        <header className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            <LockKeyhole className="h-3 w-3 text-sky-600" aria-hidden="true" />
            <span>Encrypted Portal</span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem]">
            {headingCopy.title}
          </h2>
          <p className="text-sm leading-relaxed text-slate-500">
            {headingCopy.subtitle}
          </p>
        </header>

        {statusNotice && !isAuthenticated && (
          <div
            role="status"
            className="rounded-xl border border-sky-200 bg-sky-50/80 px-3.5 py-2.5 text-xs font-medium text-sky-900"
          >
            {statusNotice}
          </div>
        )}

        {isCheckingSession ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 py-14 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-sky-600" aria-hidden="true" />
            <p className="text-sm font-medium">Checking session status...</p>
          </div>
        ) : isAuthenticated ? (
          <AuthenticatedSessionView user={user} onSignedOut={handleSignedOut} />
        ) : (
          <>
            {/* Segmented Switch between Sign In and Create Account */}
            {mode !== 'forgot' && (
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid grid-cols-2 rounded-xl border border-slate-200/90 bg-slate-100/80 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => handleModeSwitch('signin')}
                  className={`rounded-lg py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    mode === 'signin'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => handleModeSwitch('signup')}
                  className={`rounded-lg py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    mode === 'signup'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            {/* Active Form Panel */}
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

            {mode === 'signup' && (
              <SignUpForm
                onSuccess={(authenticatedUser) => {
                  setStatusNotice('');
                  onAuthenticated(authenticatedUser);
                }}
                onOpenLegal={onOpenLegal}
                onSwitchToSignIn={() => handleModeSwitch('signin')}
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

      {/* Minimalist Legal & Support Footer */}
      <footer className="mx-auto mt-8 flex w-full max-w-md flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400">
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
