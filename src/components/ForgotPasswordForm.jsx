import { useState } from 'react';
import {
  Mail,
  KeyRound,
  Lock,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { FormInput } from './ui/FormInput';
import {
  validateForgotPasswordEmail,
  validateResetPasswordForm,
} from '../utils/validation';
import { authClient } from '../services/authClient';

export function ForgotPasswordForm({ initialEmail = '', onBackToSignIn }) {
  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRequestSubmit(event) {
    event.preventDefault();
    setServerError('');

    const errors = validateForgotPasswordEmail(email);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authClient.requestPasswordReset({ email: email.trim() });
      setInfoMessage(result.message);
      if (result.devResetToken) {
        setToken(result.devResetToken);
      }
      setFieldErrors({});
      setStep('reset');
    } catch (err) {
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      setServerError(err.message || 'Unable to process reset request.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetSubmit(event) {
    event.preventDefault();
    setServerError('');

    const errors = validateResetPasswordForm({ token, newPassword, confirmPassword });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authClient.resetPassword({
        token: token.trim(),
        newPassword,
      });
      setInfoMessage(result.message);
      setStep('done');
    } catch (err) {
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      setServerError(err.message || 'Unable to reset password.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBackToSignIn}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-900 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Sign In</span>
      </button>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 p-3.5 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <p className="leading-snug">{serverError}</p>
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={handleRequestSubmit} noValidate className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Reset Your Password
            </h2>
            <p className="text-sm text-slate-500">
              Enter your registered email address and we will issue a secure password
              reset token valid for 15 minutes.
            </p>
          </div>

          <FormInput
            id="forgot-email"
            name="email"
            type="email"
            label="Registered Email Address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
            }}
            placeholder="name@vessel-or-agency.org"
            autoComplete="email"
            icon={Mail}
            error={fieldErrors.email}
            required
            disabled={isSubmitting}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#072142] to-[#0369A1] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-sky-900/15 transition-all hover:from-[#0A2B54] hover:to-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Issuing Reset Token...</span>
              </>
            ) : (
              <span>Send Reset Instructions</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setStep('reset')}
            className="w-full text-center text-xs font-medium text-sky-700 hover:text-sky-900 focus-visible:underline focus-visible:outline-none"
          >
            Already have a reset token? Enter it here
          </button>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
          {infoMessage && (
            <div
              role="status"
              className="rounded-xl border border-sky-200 bg-sky-50/80 p-3.5 text-xs leading-relaxed text-sky-900"
            >
              {infoMessage} In local development, check the backend server console for
              the issued reset token.
            </div>
          )}

          <FormInput
            id="reset-token"
            name="token"
            label="Password Reset Token"
            value={token}
            onChange={(e) => {
              setToken(e.target.value);
              if (fieldErrors.token) setFieldErrors((p) => ({ ...p, token: '' }));
            }}
            placeholder="Paste your one-time reset token"
            icon={KeyRound}
            error={fieldErrors.token}
            required
            disabled={isSubmitting}
          />

          <FormInput
            id="reset-new-password"
            name="newPassword"
            type="password"
            label="New Password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (fieldErrors.newPassword) {
                setFieldErrors((p) => ({ ...p, newPassword: '' }));
              }
            }}
            placeholder="Minimum 10 characters with mixed case, digit & symbol"
            autoComplete="new-password"
            icon={Lock}
            error={fieldErrors.newPassword}
            required
            disabled={isSubmitting}
          />

          <FormInput
            id="reset-confirm-password"
            name="confirmPassword"
            type="password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((p) => ({ ...p, confirmPassword: '' }));
              }
            }}
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            icon={Lock}
            error={fieldErrors.confirmPassword}
            required
            disabled={isSubmitting}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#072142] to-[#0369A1] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-sky-900/15 transition-all hover:from-[#0A2B54] hover:to-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Updating Password...</span>
              </>
            ) : (
              <span>Confirm New Password</span>
            )}
          </button>
        </form>
      )}

      {step === 'done' && (
        <div
          role="status"
          className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-slate-900">
                Password Reset Complete
              </h3>
              <p className="text-sm text-slate-700">{infoMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onBackToSignIn}
            className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Proceed to Sign In
          </button>
        </div>
      )}
    </div>
  );
}
