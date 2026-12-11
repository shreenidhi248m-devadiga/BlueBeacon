import { describe, expect, it } from 'vitest';
import {
  evaluatePasswordStrength,
  validateEmail,
  validateSignInForm,
  validateSignUpForm,
} from '../src/utils/validation.js';

describe('BlueBeacon client validation', () => {
  it('validates email addresses accurately', () => {
    expect(validateEmail('')).toBe('Email address is required.');
    expect(validateEmail('not-an-email')).toContain('valid email');
    expect(validateEmail('captain@bluebeacon.org')).toBe('');
  });

  it('evaluates password complexity rules', () => {
    const weak = evaluatePasswordStrength('abc123');
    expect(weak.isStrong).toBe(false);

    const strong = evaluatePasswordStrength('OceanWatch!2026');
    expect(strong.isStrong).toBe(true);
    expect(strong.label).toBe('Strong');
  });

  it('rejects missing fields on sign-in', () => {
    const errors = validateSignInForm({ email: '', password: '' });
    expect(errors.email).toBeTruthy();
    expect(errors.password).toBeTruthy();
  });

  it('blocks non-public roles in sign-up validation', () => {
    const errors = validateSignUpForm({
      fullName: 'Test Admin',
      email: 'admin@bluebeacon.org',
      role: 'admin',
      password: 'OceanWatch!2026',
      confirmPassword: 'OceanWatch!2026',
      acceptedTerms: true,
    });
    expect(errors.role).toBeTruthy();
  });

  it('accepts valid fisherman registration', () => {
    const errors = validateSignUpForm({
      fullName: 'Aarav Menon',
      email: 'aarav@vessel.org',
      role: 'fisherman',
      vesselName: 'FV Sea Horizon',
      vesselRegistration: 'IND-KA-4492',
      password: 'OceanWatch!2026',
      confirmPassword: 'OceanWatch!2026',
      acceptedTerms: true,
    });
    expect(errors).toEqual({});
  });
});
