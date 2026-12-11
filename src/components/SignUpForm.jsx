import { useState } from 'react';
import {
  User,
  Mail,
  Lock,
  Anchor,
  LifeBuoy,
  Check,
  Loader2,
  AlertTriangle,
  Clock,
  Info,
  Ship,
} from 'lucide-react';
import { FormInput } from './ui/FormInput';
import {
  evaluatePasswordStrength,
  validateSignUpForm,
} from '../utils/validation';
import { authClient } from '../services/authClient';

const PUBLIC_ROLES = [
  {
    id: 'fisherman',
    title: 'Fisherman / Boat Owner',
    subtitle: 'Vessel telemetry, last location & SOS alerts',
    badge: 'Instant Access',
    icon: Anchor,
  },
  {
    id: 'officer',
    title: 'Rescue / Monitoring Officer',
    subtitle: 'Monitor fleet & manage emergency dispatch',
    badge: 'Requires Admin Approval',
    icon: LifeBuoy,
  },
];

export function SignUpForm({ onSuccess, onOpenLegal, onSwitchToSignIn }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    role: 'fisherman',
    vesselName: '',
    vesselRegistration: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [pendingApprovalUser, setPendingApprovalUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordStrength = evaluatePasswordStrength(formData.password);

  function handleChange(field) {
    return (event) => {
      const value =
        field === 'acceptedTerms' ? event.target.checked : event.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (fieldErrors[field]) {
        setFieldErrors((prev) => ({ ...prev, [field]: '' }));
      }
      if (submitError) setSubmitError('');
    };
  }

  function handleRoleSelect(roleId) {
    setFormData((prev) => ({ ...prev, role: roleId }));
    if (fieldErrors.role) {
      setFieldErrors((prev) => ({ ...prev, role: '' }));
    }
    if (submitError) setSubmitError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const errors = validateSignUpForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await authClient.register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        vesselName: formData.role === 'fisherman' ? formData.vesselName.trim() : undefined,
        vesselRegistration:
          formData.role === 'fisherman' ? formData.vesselRegistration.trim() : undefined,
        acceptedTerms: formData.acceptedTerms,
      });

      if (response.requiresApproval) {
        setPendingApprovalUser(response.user);
        return;
      }

      if (response.authenticated && response.user) {
        onSuccess(response.user);
      }
    } catch (err) {
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      setSubmitError(err.message || 'Unable to create account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (pendingApprovalUser) {
    return (
      <div
        role="status"
        className="space-y-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-slate-800"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-slate-900">
              Officer Verification Pending
            </h3>
            <p className="text-sm leading-relaxed text-slate-700">
              Your Rescue / Monitoring Officer request for{' '}
              <span className="font-semibold text-slate-900">
                {pendingApprovalUser.email}
              </span>{' '}
              has been recorded.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200/80 bg-white/80 p-3.5 text-xs leading-relaxed text-slate-600">
          For maritime command security, Officer accounts remain inactive until reviewed
          and approved by an authorized BlueBeacon Administrator. You will be able to
          sign in once approval is granted.
        </div>

        <button
          type="button"
          onClick={() => onSwitchToSignIn(pendingApprovalUser.email)}
          className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
        >
          Return to Sign In
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 p-3.5 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <p className="leading-snug">{submitError}</p>
        </div>
      )}

      <FormInput
        id="signup-fullname"
        name="fullName"
        label="Full Name"
        value={formData.fullName}
        onChange={handleChange('fullName')}
        placeholder="Capt. Aarav Menon"
        autoComplete="name"
        icon={User}
        error={fieldErrors.fullName}
        required
        disabled={isSubmitting}
      />

      <FormInput
        id="signup-email"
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

      {/* Role Selection — Public Roles Only */}
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">
          Account Role <span className="text-sky-600">*</span>
        </legend>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {PUBLIC_ROLES.map((roleOption) => {
            const Icon = roleOption.icon;
            const selected = formData.role === roleOption.id;
            return (
              <button
                key={roleOption.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={isSubmitting}
                onClick={() => handleRoleSelect(roleOption.id)}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1 ${
                  selected
                    ? 'border-sky-600 bg-sky-50/60 ring-2 ring-sky-500/15'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                      selected
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      roleOption.id === 'officer'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {roleOption.badge}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-900">
                  {roleOption.title}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  {roleOption.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        <p className="flex items-start gap-1.5 text-[11px] text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>
            Administrator accounts are provisioned securely server-side and cannot be
            self-assigned during public registration.
          </span>
        </p>
      </fieldset>

      {formData.role === 'fisherman' && (
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:grid-cols-2">
          <FormInput
            id="signup-vessel-name"
            name="vesselName"
            label="Vessel Name (Optional)"
            value={formData.vesselName}
            onChange={handleChange('vesselName')}
            placeholder="FV Sea Horizon"
            icon={Ship}
            error={fieldErrors.vesselName}
            disabled={isSubmitting}
          />
          <FormInput
            id="signup-vessel-reg"
            name="vesselRegistration"
            label="Boat Reg. ID (Optional)"
            value={formData.vesselRegistration}
            onChange={handleChange('vesselRegistration')}
            placeholder="IND-KA-4492"
            error={fieldErrors.vesselRegistration}
            disabled={isSubmitting}
          />
        </div>
      )}

      <div className="space-y-2">
        <FormInput
          id="signup-password"
          name="password"
          type="password"
          label="Create Password"
          value={formData.password}
          onChange={handleChange('password')}
          placeholder="Minimum 10 characters"
          autoComplete="new-password"
          icon={Lock}
          error={fieldErrors.password}
          required
          disabled={isSubmitting}
        />

        {/* Password Strength Indicator */}
        {formData.password.length > 0 && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">Password strength</span>
              <span
                className={`font-semibold ${
                  passwordStrength.isStrong
                    ? 'text-emerald-700'
                    : passwordStrength.passedCount >= 3
                    ? 'text-amber-700'
                    : 'text-rose-600'
                }`}
              >
                {passwordStrength.label}
              </span>
            </div>
            <div className="mb-2.5 grid grid-cols-5 gap-1" aria-hidden="true">
              {passwordStrength.rules.map((rule, index) => (
                <div
                  key={rule.id}
                  className={`h-1.5 rounded-full transition-colors ${
                    index < passwordStrength.passedCount
                      ? passwordStrength.isStrong
                        ? 'bg-emerald-500'
                        : passwordStrength.passedCount >= 3
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {passwordStrength.rules.map((rule) => (
                <li
                  key={rule.id}
                  className={`flex items-center gap-1.5 text-[11px] ${
                    rule.passed ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  <Check
                    className={`h-3 w-3 shrink-0 ${
                      rule.passed ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <FormInput
        id="signup-confirm-password"
        name="confirmPassword"
        type="password"
        label="Confirm Password"
        value={formData.confirmPassword}
        onChange={handleChange('confirmPassword')}
        placeholder="Re-enter your password"
        autoComplete="new-password"
        icon={Lock}
        error={fieldErrors.confirmPassword}
        required
        disabled={isSubmitting}
      />

      <div className="space-y-1">
        <label
          htmlFor="signup-terms"
          className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600 select-none"
        >
          <input
            id="signup-terms"
            type="checkbox"
            checked={formData.acceptedTerms}
            onChange={handleChange('acceptedTerms')}
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.acceptedTerms)}
            aria-describedby={fieldErrors.acceptedTerms ? 'signup-terms-error' : undefined}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
          />
          <span>
            I agree to the BlueBeacon{' '}
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="font-semibold text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              Terms of Service
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="font-semibold text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              Privacy Policy
            </button>
            .
          </span>
        </label>
        {fieldErrors.acceptedTerms && (
          <p id="signup-terms-error" role="alert" className="text-xs font-medium text-rose-600">
            {fieldErrors.acceptedTerms}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#072142] to-[#0369A1] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-sky-900/15 transition-all duration-150 hover:from-[#0A2B54] hover:to-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Creating Account...</span>
          </>
        ) : (
          <span>
            {formData.role === 'officer'
              ? 'Request Officer Account'
              : 'Create Account'}
          </span>
        )}
      </button>
    </form>
  );
}
