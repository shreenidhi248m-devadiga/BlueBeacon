import { CONFIG } from '../config.js';

export function parseCookies(cookieHeader = '') {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') {
    return cookies;
  }
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const rawValue = pair.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }
  return cookies;
}

export function attachSecurityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  res.setHeader('Cache-Control', 'no-store');
  next();
}

function isLocalDevHost(hostname) {
  if (!hostname) return false;
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]' || hostname === '::1') {
    return true;
  }
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname) || /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return true;
  }
  const match172 = hostname.match(/^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
  if (match172) {
    const secondOctet = Number(match172[1]);
    return secondOctet >= 16 && secondOctet <= 31;
  }
  return false;
}

function isAllowedOrigin(origin, req) {
  if (CONFIG.ALLOWED_ORIGINS.has(origin)) {
    return true;
  }
  try {
    const parsed = new URL(origin);
    if (req.headers.host && parsed.host === req.headers.host) {
      return true;
    }
    if (!CONFIG.IS_PRODUCTION && (parsed.protocol === 'http:' || parsed.protocol === 'https:')) {
      return isLocalDevHost(parsed.hostname);
    }
  } catch {
    return false;
  }
  return false;
}

export function verifyCsrfAndOrigin(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }

  const origin = req.headers.origin;
  if (origin && !isAllowedOrigin(origin, req)) {
    return res.status(403).json({
      error: 'ORIGIN_FORBIDDEN',
      message: 'Cross-origin state-changing request rejected.',
    });
  }

  const requestedWith = req.headers['x-bluebeacon-client'];
  if (requestedWith !== 'web-auth-v1') {
    return res.status(403).json({
      error: 'CSRF_HEADER_MISSING',
      message: 'Missing required client security header.',
    });
  }

  return next();
}

export function createRateLimiter({ windowMs = 15 * 60 * 1000, maxAttempts = 20 } = {}) {
  const buckets = new Map();

  return function rateLimit(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const entry = buckets.get(key);

    if (!entry || entry.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > maxAttempts) {
      const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Too many authentication attempts. Please wait a few minutes and try again.',
      });
    }

    return next();
  };
}

export function createAuthMiddleware(store) {
  async function requireAuth(req, res, next) {
    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[CONFIG.SESSION_COOKIE_NAME];
    if (!sid) {
      return res.status(401).json({
        error: 'UNAUTHENTICATED',
        message: 'Authentication required. Please sign in.',
      });
    }

    const result = await store.getSessionWithUser(sid);
    if (!result) {
      res.clearCookie(CONFIG.SESSION_COOKIE_NAME, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      });
      return res.status(401).json({
        error: 'SESSION_INVALID',
        message: 'Your session has expired or is no longer valid.',
      });
    }

    req.auth = result;
    req.sessionToken = sid;
    return next();
  }

  function requireRole(...allowedRoles) {
    const allowed = new Set(allowedRoles);
    return function roleGuard(req, res, next) {
      if (!req.auth?.user) {
        return res.status(401).json({
          error: 'UNAUTHENTICATED',
          message: 'Authentication required.',
        });
      }
      if (!allowed.has(req.auth.user.role)) {
        return res.status(403).json({
          error: 'FORBIDDEN_ROLE',
          message: `Access denied. Required role: ${[...allowed].join(' or ')}.`,
        });
      }
      return next();
    };
  }

  return { requireAuth, requireRole };
}
