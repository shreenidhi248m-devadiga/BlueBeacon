import { useState } from 'react';
import { Mail, Lock, Loader2, AlertTriangle, ArrowRight } from 'lucide-react';
import { FormInput } from './ui/FormInput';
import { validateSignInForm } from '../utils/validation';
import { authClient } from '../services/authClient';

export function SignInForm({ onSuccess, onForgotPassword }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(field) {
    return (event) => {
      const value = field === 'rememberMe' ? event.target.checked : event.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (fieldErrors[field]) {
        setFieldErrors((prev) => ({ ...prev, [field]: '' }));
      }
      if (authError) setAuthError('');
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setAuthError('');

    const errors = validateSignInForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await authClient.login({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe: formData.rememberMe,
      });

      onSuccess(response.user);
    } catch (err) {
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors(err.fieldErrors);
      }
      setAuthError(
        err.message || 'Unable to sign in. Verify your credentials and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {authError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 p-3.5 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <p className="leading-snug">{authError}</p>
        </div>
      )}

      <FormInput
        id="signin-email"
        name="email"
        type="email"
        label="Email Address"
        value={formData.email}
        onChange={handleChange('email')}
        placeholder="name@vessel-or-agency.org"
        autoComplete="email"
        icon={Mail}
        error={fieldErrors.email}
        required
        disabled={isSubmitting}
      />

      <FormInput
        id="signin-password"
        name="password"
        type="password"
        label="Password"
        value={formData.password}
        onChange={handleChange('password')}
        placeholder="Enter your password"
        autoComplete="current-password"
        icon={Lock}
        error={fieldErrors.password}
        required
        disabled={isSubmitting}
        rightLabelSlot={
          <button
            type="button"
            onClick={() => onForgotPassword(formData.email)}
            className="text-xs font-semibold text-sky-700 transition-colors hover:text-sky-900 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            Forgot password?
          </button>
        }
      />

      <div className="flex items-center justify-between pt-0.5">
        <label
          htmlFor="signin-remember"
          className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] text-slate-600 select-none"
        >
          <input
            id="signin-remember"
            type="checkbox"
            checked={formData.rememberMe}
            onChange={handleChange('rememberMe')}
            disabled={isSubmitting}
            className="h-4 w-4 rounded border-slate-300 text-sky-600 accent-sky-700 transition focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
          />
          <span>Remember me for 14 days</span>
        </label>
        <span className="font-mono text-[11px] text-slate-400">TLS 1.3</span>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#051B38] via-[#073B6B] to-[#0284C7] px-4 py-3 text-[15px] font-semibold text-white shadow-[0_10px_24px_-6px_rgba(3,105,161,0.45)] transition-all duration-200 hover:-translate-y-[1px] hover:from-[#07244A] hover:via-[#08457D] hover:to-[#0396DE] hover:shadow-[0_14px_28px_-6px_rgba(2,132,199,0.5)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Verifying Credentials...</span>
          </>
        ) : (
          <>
            <span>Sign In Securely</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </>
        )}
      </button>
    </form>
  );
}
