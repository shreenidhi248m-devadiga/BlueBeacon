import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { ACCOUNT_STATUS, CONFIG, ROLES } from '../config.js';

const scryptAsync = promisify(crypto.scrypt);
const SCRYPT_KEY_LENGTH = 64;

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scryptAsync(password, salt, SCRYPT_KEY_LENGTH);
  return `${salt}:${Buffer.from(derivedKey).toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const expectedBuffer = Buffer.from(keyHex, 'hex');
  const derivedKey = Buffer.from(await scryptAsync(password, salt, SCRYPT_KEY_LENGTH));
  if (expectedBuffer.length !== derivedKey.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuffer, derivedKey);
}

export function hashOpaqueToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    vesselName: user.vesselName || null,
    vesselRegistration: user.vesselRegistration || null,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt || null,
  };
}

export function createUserStore(dbPath = CONFIG.DB_PATH) {
  let writeQueue = Promise.resolve();

  async function ensureInitialized() {
    await fs.mkdir(path.dirname(dbPath), { recursive: true });
    try {
      await fs.access(dbPath);
    } catch {
      const initialData = {
        users: [],
        sessions: [],
        resetTokens: [],
      };
      await atomicWrite(initialData);
    }
  }

  async function atomicWrite(data) {
    const tmpPath = `${dbPath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
    await fs.rename(tmpPath, dbPath);
  }

  async function readDb() {
    await ensureInitialized();
    const raw = await fs.readFile(dbPath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      resetTokens: Array.isArray(parsed.resetTokens) ? parsed.resetTokens : [],
    };
  }

  function mutateDb(mutator) {
    const task = writeQueue.then(async () => {
      const db = await readDb();
      const result = await mutator(db);
      await atomicWrite(db);
      return result;
    });
    writeQueue = task.catch(() => {});
    return task;
  }

  async function findUserByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase();
    const db = await readDb();
    return db.users.find((u) => u.email === normalized) || null;
  }

  async function findUserById(id) {
    const db = await readDb();
    return db.users.find((u) => u.id === id) || null;
  }

  async function listUsers() {
    const db = await readDb();
    return db.users.map(sanitizeUser);
  }

  async function createUser({
    fullName,
    email,
    password,
    role,
    status,
    vesselName = null,
    vesselRegistration = null,
  }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const passwordHash = await hashPassword(password);

    return mutateDb((db) => {
      const existing = db.users.find((u) => u.email === normalizedEmail);
      if (existing) {
        const err = new Error('An account with this email address already exists.');
        err.code = 'EMAIL_EXISTS';
        throw err;
      }

      const newUser = {
        id: crypto.randomUUID(),
        fullName: String(fullName).trim(),
        email: normalizedEmail,
        passwordHash,
        role,
        status,
        vesselName: vesselName ? String(vesselName).trim() : null,
        vesselRegistration: vesselRegistration ? String(vesselRegistration).trim().toUpperCase() : null,
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
      };

      db.users.push(newUser);
      return sanitizeUser(newUser);
    });
  }

  async function updateUserStatus(userId, nextStatus) {
    return mutateDb((db) => {
      const user = db.users.find((u) => u.id === userId);
      if (!user) return null;
      user.status = nextStatus;
      return sanitizeUser(user);
    });
  }

  async function recordLogin(userId) {
    return mutateDb((db) => {
      const user = db.users.find((u) => u.id === userId);
      if (!user) return null;
      user.lastLoginAt = new Date().toISOString();
      return sanitizeUser(user);
    });
  }

  async function createSession({ userId, rememberMe = false, userAgent = '', ip = '' }) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashOpaqueToken(rawToken);
    const ttlMs = rememberMe ? CONFIG.SESSION_TTL_REMEMBER_MS : CONFIG.SESSION_TTL_DEFAULT_MS;
    const now = Date.now();

    await mutateDb((db) => {
      // Prune expired sessions on write
      db.sessions = db.sessions.filter((s) => s.expiresAt > now);
      db.sessions.push({
        id: crypto.randomUUID(),
        tokenHash,
        userId,
        rememberMe: Boolean(rememberMe),
        createdAt: now,
        expiresAt: now + ttlMs,
        userAgent: String(userAgent || '').slice(0, 200),
        ip: String(ip || '').slice(0, 64),
      });
    });

    return { rawToken, ttlMs, rememberMe: Boolean(rememberMe) };
  }

  async function getSessionWithUser(rawToken) {
    if (!rawToken || typeof rawToken !== 'string') return null;
    const tokenHash = hashOpaqueToken(rawToken);
    const db = await readDb();
    const now = Date.now();
    const session = db.sessions.find((s) => s.tokenHash === tokenHash && s.expiresAt > now);
    if (!session) return null;
    const user = db.users.find((u) => u.id === session.userId);
    if (!user || user.status !== ACCOUNT_STATUS.ACTIVE) {
      return null;
    }
    return {
      session: {
        id: session.id,
        rememberMe: session.rememberMe,
        expiresAt: new Date(session.expiresAt).toISOString(),
      },
      user: sanitizeUser(user),
    };
  }

  async function revokeSession(rawToken) {
    if (!rawToken || typeof rawToken !== 'string') return;
    const tokenHash = hashOpaqueToken(rawToken);
    await mutateDb((db) => {
      db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
    });
  }

  async function revokeAllUserSessions(userId) {
    await mutateDb((db) => {
      db.sessions = db.sessions.filter((s) => s.userId !== userId);
    });
  }

  async function createPasswordResetToken(email) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const rawToken = crypto.randomBytes(24).toString('base64url');
    const tokenHash = hashOpaqueToken(rawToken);
    const now = Date.now();

    const result = await mutateDb((db) => {
      db.resetTokens = db.resetTokens.filter((t) => t.expiresAt > now && !t.used);
      const user = db.users.find((u) => u.email === normalizedEmail);
      if (!user) return null;

      db.resetTokens.push({
        id: crypto.randomUUID(),
        tokenHash,
        userId: user.id,
        createdAt: now,
        expiresAt: now + CONFIG.RESET_TOKEN_TTL_MS,
        used: false,
      });

      return {
        rawToken,
        expiresAt: new Date(now + CONFIG.RESET_TOKEN_TTL_MS).toISOString(),
        user: sanitizeUser(user),
      };
    });

    return result;
  }

  async function resetPasswordWithToken(rawToken, newPassword) {
    const tokenHash = hashOpaqueToken(String(rawToken || '').trim());
    const newPasswordHash = await hashPassword(newPassword);
    const now = Date.now();

    return mutateDb((db) => {
      const record = db.resetTokens.find(
        (t) => t.tokenHash === tokenHash && !t.used && t.expiresAt > now
      );
      if (!record) {
        const err = new Error('Invalid or expired password reset token.');
        err.code = 'INVALID_RESET_TOKEN';
        throw err;
      }

      const user = db.users.find((u) => u.id === record.userId);
      if (!user) {
        const err = new Error('Associated account was not found.');
        err.code = 'INVALID_RESET_TOKEN';
        throw err;
      }

      user.passwordHash = newPasswordHash;
      record.used = true;
      // Revoke active sessions after password reset for security
      db.sessions = db.sessions.filter((s) => s.userId !== user.id);

      return sanitizeUser(user);
    });
  }

  async function provisionAdmin({ fullName, email, password }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const passwordHash = await hashPassword(password);

    return mutateDb((db) => {
      const existing = db.users.find((u) => u.email === normalizedEmail);
      if (existing) {
        existing.role = ROLES.ADMIN;
        existing.status = ACCOUNT_STATUS.ACTIVE;
        existing.passwordHash = passwordHash;
        if (fullName) existing.fullName = String(fullName).trim();
        return sanitizeUser(existing);
      }

      const adminUser = {
        id: crypto.randomUUID(),
        fullName: String(fullName).trim(),
        email: normalizedEmail,
        passwordHash,
        role: ROLES.ADMIN,
        status: ACCOUNT_STATUS.ACTIVE,
        vesselName: null,
        vesselRegistration: null,
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
      };
      db.users.push(adminUser);
      return sanitizeUser(adminUser);
    });
  }

  return {
    findUserByEmail,
    findUserById,
    listUsers,
    createUser,
    updateUserStatus,
    recordLogin,
    createSession,
    getSessionWithUser,
    revokeSession,
    revokeAllUserSessions,
    createPasswordResetToken,
    resetPasswordWithToken,
    provisionAdmin,
  };
}
