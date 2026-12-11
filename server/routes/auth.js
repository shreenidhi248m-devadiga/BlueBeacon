import express from 'express';
import {
  ACCOUNT_STATUS,
  CONFIG,
  PUBLIC_REGISTRATION_ROLES,
  ROLES,
} from '../config.js';
import { verifyPassword } from '../store/userStore.js';
import { parseCookies } from '../middleware/auth.js';
import {
  validateEmail,
  validateFullName,
  validatePasswordStrength,
} from '../utils/validators.js';

function getSessionCookieOptions(ttlMs, rememberMe) {
  const options = {
    httpOnly: true,
    sameSite: 'lax',
    secure: CONFIG.IS_PRODUCTION,
    path: '/',
  };
  if (rememberMe) {
    options.maxAge = ttlMs;
  }
  return options;
}

export function createAuthRouter(store, { authMiddleware, authRateLimiter }) {
  const router = express.Router();

  router.get('/session', async (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[CONFIG.SESSION_COOKIE_NAME];
    if (!sid) {
      return res.json({ authenticated: false, user: null, session: null });
    }

    const result = await store.getSessionWithUser(sid);
    if (!result) {
      res.clearCookie(CONFIG.SESSION_COOKIE_NAME, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      });
      return res.json({ authenticated: false, user: null, session: null });
    }

    return res.json({
      authenticated: true,
      user: result.user,
      session: result.session,
    });
  });

  router.post('/register', authRateLimiter, async (req, res) => {
    const {
      fullName,
      email,
      password,
      role = ROLES.FISHERMAN,
      vesselName,
      vesselRegistration,
      acceptedTerms,
    } = req.body || {};

    const fieldErrors = {};
    const nameError = validateFullName(fullName);
    if (nameError) fieldErrors.fullName = nameError;

    const emailError = validateEmail(email);
    if (emailError) fieldErrors.email = emailError;

    const passwordError = validatePasswordStrength(password);
    if (passwordError) fieldErrors.password = passwordError;

    if (!acceptedTerms) {
      fieldErrors.acceptedTerms = 'You must accept the Terms of Service and Privacy Policy.';
    }

    if (role === ROLES.ADMIN) {
      return res.status(403).json({
        error: 'ROLE_NOT_PUBLIC',
        message:
          'Administrator accounts cannot be created through public registration. Contact your maritime authority or use server-side provisioning.',
      });
    }

    if (!PUBLIC_REGISTRATION_ROLES.has(role)) {
      fieldErrors.role = 'Select a valid public registration role.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Please review the highlighted fields.',
        fieldErrors,
      });
    }

    const initialStatus =
      role === ROLES.OFFICER ? ACCOUNT_STATUS.PENDING_APPROVAL : ACCOUNT_STATUS.ACTIVE;

    try {
      const user = await store.createUser({
        fullName,
        email,
        password,
        role,
        status: initialStatus,
        vesselName: role === ROLES.FISHERMAN ? vesselName : null,
        vesselRegistration: role === ROLES.FISHERMAN ? vesselRegistration : null,
      });

      if (initialStatus === ACCOUNT_STATUS.PENDING_APPROVAL) {
        return res.status(201).json({
          authenticated: false,
          requiresApproval: true,
          user,
          message:
            'Your Rescue / Monitoring Officer account request has been submitted and is pending administrator approval before sign-in.',
        });
      }

      const { rawToken, ttlMs } = await store.createSession({
        userId: user.id,
        rememberMe: false,
        userAgent: req.headers['user-agent'],
        ip: req.ip,
      });

      res.cookie(CONFIG.SESSION_COOKIE_NAME, rawToken, getSessionCookieOptions(ttlMs, false));

      return res.status(201).json({
        authenticated: true,
        requiresApproval: false,
        user,
        message: 'Account created and verified.',
      });
    } catch (err) {
      if (err.code === 'EMAIL_EXISTS') {
        return res.status(409).json({
          error: 'EMAIL_EXISTS',
          message: 'An account with this email address already exists.',
          fieldErrors: { email: 'This email address is already registered.' },
        });
      }
      throw err;
    }
  });

  router.post('/login', authRateLimiter, async (req, res) => {
    const { email, password, rememberMe = false } = req.body || {};

    const fieldErrors = {};
    const emailError = validateEmail(email);
    if (emailError) fieldErrors.email = emailError;
    if (!password || typeof password !== 'string') {
      fieldErrors.password = 'Password is required.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Please provide a valid email address and password.',
        fieldErrors,
      });
    }

    const user = await store.findUserByEmail(email);
    const passwordMatches = user ? await verifyPassword(password, user.passwordHash) : false;

    if (!user || !passwordMatches) {
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid email address or password. Please check your credentials and try again.',
      });
    }

    if (user.status === ACCOUNT_STATUS.PENDING_APPROVAL) {
      return res.status(403).json({
        error: 'ACCOUNT_PENDING_APPROVAL',
        message:
          'Your Rescue / Monitoring Officer account is awaiting administrator approval. You will be able to sign in once approved.',
      });
    }

    if (user.status === ACCOUNT_STATUS.SUSPENDED) {
      return res.status(403).json({
        error: 'ACCOUNT_SUSPENDED',
        message: 'This account has been suspended. Contact your BlueBeacon administrator.',
      });
    }

    const updatedUser = await store.recordLogin(user.id);
    const { rawToken, ttlMs } = await store.createSession({
      userId: user.id,
      rememberMe: Boolean(rememberMe),
      userAgent: req.headers['user-agent'],
      ip: req.ip,
    });

    res.cookie(
      CONFIG.SESSION_COOKIE_NAME,
      rawToken,
      getSessionCookieOptions(ttlMs, Boolean(rememberMe))
    );

    return res.json({
      authenticated: true,
      user: updatedUser,
      message: 'Signed in securely.',
    });
  });

  router.post('/logout', async (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[CONFIG.SESSION_COOKIE_NAME];
    if (sid) {
      await store.revokeSession(sid);
    }

    res.clearCookie(CONFIG.SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: CONFIG.IS_PRODUCTION,
      path: '/',
    });

    return res.json({
      authenticated: false,
      message: 'You have been signed out securely.',
    });
  });

  router.post('/forgot-password', authRateLimiter, async (req, res) => {
    const { email } = req.body || {};
    const emailError = validateEmail(email);
    if (emailError) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: emailError,
        fieldErrors: { email: emailError },
      });
    }

    const resetResult = await store.createPasswordResetToken(email);

    // Log token on the server only during local development; in production send via transactional email.
    if (resetResult && !CONFIG.IS_PRODUCTION) {
      console.info(
        `[BlueBeacon Auth] Password reset token for ${resetResult.user.email}: ${resetResult.rawToken} (expires ${resetResult.expiresAt})`
      );
    }

    const payload = {
      message:
        'If an account matching that email exists, password reset instructions have been issued.',
    };

    if (resetResult && !CONFIG.IS_PRODUCTION && process.env.BLUEBEACON_EXPOSE_DEV_RESET === 'true') {
      payload.devResetToken = resetResult.rawToken;
    }

    return res.json(payload);
  });

  router.post('/reset-password', authRateLimiter, async (req, res) => {
    const { token, newPassword } = req.body || {};
    const fieldErrors = {};

    if (!token || typeof token !== 'string' || !token.trim()) {
      fieldErrors.token = 'Reset token is required.';
    }

    const passwordError = validatePasswordStrength(newPassword);
    if (passwordError) {
      fieldErrors.newPassword = passwordError;
    }

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Please provide a valid reset token and strong new password.',
        fieldErrors,
      });
    }

    try {
      await store.resetPasswordWithToken(token, newPassword);
      return res.json({
        message: 'Password updated successfully. You can now sign in with your new password.',
      });
    } catch (err) {
      if (err.code === 'INVALID_RESET_TOKEN') {
        return res.status(400).json({
          error: 'INVALID_RESET_TOKEN',
          message: 'This reset token is invalid or has expired. Request a new reset link.',
          fieldErrors: { token: 'Invalid or expired reset token.' },
        });
      }
      throw err;
    }
  });

  router.get('/me', authMiddleware.requireAuth, (req, res) => {
    return res.json({
      user: req.auth.user,
      session: req.auth.session,
    });
  });

  return router;
}
