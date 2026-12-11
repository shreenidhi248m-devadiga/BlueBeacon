const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PASSWORD_RULES = [
  {
    id: 'length',
    label: 'At least 10 characters',
    test: (value) => value.length >= 10,
  },
  {
    id: 'upper',
    label: 'One uppercase letter',
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: 'lower',
    label: 'One lowercase letter',
    test: (value) => /[a-z]/.test(value),
  },
  {
    id: 'number',
    label: 'One number',
    test: (value) => /[0-9]/.test(value),
  },
  {
    id: 'symbol',
    label: 'One special character',
    test: (value) => /[^A-Za-z0-9]/.test(value),
  },
];

export function evaluatePasswordStrength(password = '') {
  const value = String(password);
  const results = PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(value),
  }));
  const passedCount = results.filter((r) => r.passed).length;

  let label = 'Too weak';
  if (passedCount >= 5) label = 'Strong';
  else if (passedCount >= 3) label = 'Moderate';
  else if (passedCount >= 1) label = 'Weak';

  return {
    rules: results,
    passedCount,
    totalCount: PASSWORD_RULES.length,
    isStrong: passedCount === PASSWORD_RULES.length,
    label,
  };
}

export function validateEmail(email) {
  const trimmed = String(email || '').trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed)) {
    return 'Please enter a valid email address (e.g. captain@vessel.org).';
  }
  return '';
}

export function validateFullName(fullName) {
  const trimmed = String(fullName || '').trim();
  if (!trimmed) {
    return 'Full name is required.';
  }
  if (trimmed.length < 2) {
    return 'Full name must be at least 2 characters.';
  }
  if (trimmed.length > 100) {
    return 'Full name must be 100 characters or fewer.';
  }
  return '';
}

export function validateSignInForm({ email, password }) {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (!password) {
    errors.password = 'Password is required.';
  }
  return errors;
}

export function validateSignUpForm({
  fullName,
  email,
  role,
  vesselName,
  vesselRegistration,
  password,
  confirmPassword,
  acceptedTerms,
}) {
  const errors = {};

  const nameError = validateFullName(fullName);
  if (nameError) errors.fullName = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (role !== 'fisherman' && role !== 'officer') {
    errors.role = 'Please select a valid registration role.';
  }

  if (role === 'fisherman' && vesselName && vesselName.trim().length > 80) {
    errors.vesselName = 'Vessel name must be 80 characters or fewer.';
  }

  if (role === 'fisherman' && vesselRegistration && vesselRegistration.trim().length > 32) {
    errors.vesselRegistration = 'Registration ID must be 32 characters or fewer.';
  }

  const strength = evaluatePasswordStrength(password);
  if (!password) {
    errors.password = 'Create a strong password.';
  } else if (!strength.isStrong) {
    errors.password = 'Password does not meet all security requirements below.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!acceptedTerms) {
    errors.acceptedTerms = 'Please accept the Terms of Service and Privacy Policy.';
  }

  return errors;
}

export function validateForgotPasswordEmail(email) {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  return errors;
}

export function validateResetPasswordForm({ token, newPassword, confirmPassword }) {
  const errors = {};
  if (!String(token || '').trim()) {
    errors.token = 'Enter the reset token provided to you.';
  }
  const strength = evaluatePasswordStrength(newPassword);
  if (!newPassword) {
    errors.newPassword = 'New password is required.';
  } else if (!strength.isStrong) {
    errors.newPassword = 'New password does not meet all security requirements.';
  }
  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.';
  } else if (newPassword !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}
