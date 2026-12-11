import express from 'express';
import {
  attachSecurityHeaders,
  createAuthMiddleware,
  createRateLimiter,
  verifyCsrfAndOrigin,
} from './middleware/auth.js';
import { createAuthRouter } from './routes/auth.js';
import { createProtectedRouter } from './routes/protected.js';
import { createUserStore } from './store/userStore.js';

export function createApp({ dbPath, rateLimitMax = 30 } = {}) {
  const app = express();
  const store = createUserStore(dbPath);
  const authMiddleware = createAuthMiddleware(store);
  const authRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxAttempts: rateLimitMax,
  });

  app.disable('x-powered-by');
  app.use(attachSecurityHeaders);
  app.use(express.json({ limit: '32kb' }));
  app.use('/api', verifyCsrfAndOrigin);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'bluebeacon-auth' });
  });

  app.use('/api/auth', createAuthRouter(store, { authMiddleware, authRateLimiter }));
  app.use('/api/protected', createProtectedRouter(store, { authMiddleware }));

  app.use('/api', (req, res) => {
    res.status(404).json({
      error: 'API_ROUTE_NOT_FOUND',
      message: `Endpoint not found: ${req.method} ${req.originalUrl}. Restart the backend server if routes were recently updated.`,
    });
  });

  // Central JSON error handler
  app.use((err, _req, res, _next) => {
    console.error('[BlueBeacon Auth Server Error]', err);
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred. Please try again.',
    });
  });

  return { app, store };
}
