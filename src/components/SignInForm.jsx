import { useState } from 'react';
import {
  Mail,
  Lock,
  Loader2,
  AlertTriangle,
  ArrowRight,
  Zap,
  ShieldCheck,
  Radio,
  Anchor,
} from 'lucide-react';
import { FormInput } from './ui/FormInput';
import { validateSignInForm } from '../utils/validation';
import { authClient } from '../services/authClient';

// Test-only presets matching non-production accounts seeded by server/store/seedTestUsers.js
const TEST_LOGIN_PRESETS = [
  {
    id: 'admin',
    roleLabel: 'Admin',
    name: 'Harbor Master',
    email: 'admin@bluebeacon.org',
    password: 'Strong!Password123',
    icon: ShieldCheck,
  },
  {
    id: 'officer',
    roleLabel: 'Officer',
    name: 'Officer Maya',
    email: 'officer@bluebeacon.org',
    password: 'Strong!Password123',
    icon: Radio,
  },
  {
    id: 'fisherman',
    roleLabel: 'Fisherman',
    name: 'Capt. Aarav',
    email: 'captain@vessel.org',
    password: 'Strong!Password123',
    icon: Anchor,
  },
];

const SHOW_TEST_AUTOFILL = import.meta.env.VITE_ENABLE_TEST_AUTOFILL !== 'false';

export function SignInForm({ onSuccess, onForgotPassword }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activePresetId, setActivePresetId] = useState(null);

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

  async function performLogin({ email, password, rememberMe, presetId = null }) {
    setAuthError('');
    setFieldErrors({});
    setIsSubmitting(true);
    setActivePresetId(presetId);

    try {
      const response = await authClient.login({
        email: email.trim(),
        password,
        rememberMe,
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
      setActivePresetId(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setAuthError('');

    const errors = validateSignInForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    await performLogin({
      email: formData.email,
      password: formData.password,
      rememberMe: formData.rememberMe,
    });
  }

  async function handleQuickTestLogin(preset) {
    if (isSubmitting) return;

    setFormData((prev) => ({
      ...prev,
      email: preset.email,
      password: preset.password,
    }));

    await performLogin({
      email: preset.email,
      password: preset.password,
      rememberMe: formData.rememberMe,
      presetId: preset.id,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
        {isSubmitting && !activePresetId ? (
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

      {SHOW_TEST_AUTOFILL && (
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-amber-900 uppercase">
              <Zap className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              One-Click Test Login
            </span>
            <span className="rounded-full border border-amber-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-700">
              Testing Only
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {TEST_LOGIN_PRESETS.map((preset) => {
              const Icon = preset.icon;
              const isPresetLoading = isSubmitting && activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleQuickTestLogin(preset)}
                  title={`Auto-fill ${preset.email} and sign in`}
                  className="group flex flex-col items-start rounded-lg border border-slate-200/90 bg-white px-2.5 py-2 text-left shadow-2xs transition-all hover:border-sky-300 hover:bg-sky-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="flex w-full items-center justify-between gap-1 text-xs font-semibold text-[#061A38]">
                    <span className="inline-flex items-center gap-1.5">
                      {isPresetLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600" aria-hidden="true" />
                      ) : (
                        <Icon className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                      )}
                      {preset.roleLabel}
                    </span>
                    <ArrowRight
                      className="h-3 w-3 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-600"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-0.5 w-full truncate text-[11px] text-slate-500">
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-2 text-[11px] leading-snug text-amber-800/90">
            For testing purposes only — clicking a role auto-fills its test credentials (
            <code className="font-mono text-[10px] font-semibold">Strong!Password123</code>) and signs in automatically.
          </p>
        </div>
      )}
    </form>
  );
}
