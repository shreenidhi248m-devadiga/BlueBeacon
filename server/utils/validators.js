const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email) {
  const value = String(email || '').trim().toLowerCase();
  if (!value) {
    return 'Email address is required.';
  }
  if (value.length > 254 || !EMAIL_REGEX.test(value)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function validatePasswordStrength(password) {
  const value = String(password || '');
  if (!value) {
    return 'Password is required.';
  }
  if (value.length < 10) {
    return 'Password must be at least 10 characters long.';
  }
  if (!/[a-z]/.test(value)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/[A-Z]/.test(value)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[0-9]/.test(value)) {
    return 'Password must include at least one number.';
  }
  if (!/[^A-Za-z0-9]/.test(value)) {
    return 'Password must include at least one special character.';
  }
  return null;
}

export function validateFullName(fullName) {
  const value = String(fullName || '').trim();
  if (!value) {
    return 'Full name is required.';
  }
  if (value.length < 2 || value.length > 100) {
    return 'Full name must be between 2 and 100 characters.';
  }
  return null;
}
