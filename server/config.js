import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROLES = Object.freeze({
  FISHERMAN: 'fisherman',
  OFFICER: 'officer',
  ADMIN: 'admin',
});

export const ACCOUNT_STATUS = Object.freeze({
  ACTIVE: 'active',
  PENDING_APPROVAL: 'pending_approval',
  SUSPENDED: 'suspended',
});

export const PUBLIC_REGISTRATION_ROLES = new Set([ROLES.FISHERMAN, ROLES.OFFICER]);

export const CONFIG = Object.freeze({
  PORT: Number(process.env.PORT) || 4000,
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  SESSION_COOKIE_NAME: 'bluebeacon_sid',
  SESSION_TTL_DEFAULT_MS: 1000 * 60 * 60 * 8, // 8 hours
  SESSION_TTL_REMEMBER_MS: 1000 * 60 * 60 * 24 * 14, // 14 days
  RESET_TOKEN_TTL_MS: 1000 * 60 * 15, // 15 minutes
  DB_PATH: process.env.BLUEBEACON_DB_PATH || path.join(__dirname, 'data', 'db.json'),
  ALLOWED_ORIGINS: new Set(
    [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5174',
      'http://localhost:4173',
      process.env.CLIENT_ORIGIN,
    ].filter(Boolean)
  ),
});
