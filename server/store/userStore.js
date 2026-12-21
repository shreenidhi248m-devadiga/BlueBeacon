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
    preferences: user.preferences || {
      smsAlerts: true,
      emailDigests: true,
      soundAlarm: true,
      units: 'nautical',
    },
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt || null,
  };
}

const DEFAULT_PLATFORM_SETTINGS = {
  heartbeatIntervalSec: 30,
  delayedThresholdMin: 20,
  autoDispatchEnabled: false,
  weatherFeedSource: 'Demonstration Baseline',
  updatedAt: null,
};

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
        boats: [],
        sosEvents: [],
        feedbackReports: [],
        readNotificationsByUser: {},
        activityLog: [],
        platformSettings: { ...DEFAULT_PLATFORM_SETTINGS },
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
      boats: Array.isArray(parsed.boats) ? parsed.boats : [],
      sosEvents: Array.isArray(parsed.sosEvents) ? parsed.sosEvents : [],
      feedbackReports: Array.isArray(parsed.feedbackReports) ? parsed.feedbackReports : [],
      readNotificationsByUser:
        parsed.readNotificationsByUser && typeof parsed.readNotificationsByUser === 'object'
          ? parsed.readNotificationsByUser
          : {},
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
      platformSettings:
        parsed.platformSettings && typeof parsed.platformSettings === 'object'
          ? { ...DEFAULT_PLATFORM_SETTINGS, ...parsed.platformSettings }
          : { ...DEFAULT_PLATFORM_SETTINGS },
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

  async function provisionUserWithRole({
    fullName,
    email,
    password,
    role,
    status = ACCOUNT_STATUS.ACTIVE,
    vesselName = null,
    vesselRegistration = null,
  }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const passwordHash = await hashPassword(password);

    return mutateDb((db) => {
      const existing = db.users.find((u) => u.email === normalizedEmail);
      if (existing) {
        existing.role = role;
        existing.status = status;
        existing.passwordHash = passwordHash;
        if (fullName) existing.fullName = String(fullName).trim();
        if (vesselName !== null) existing.vesselName = vesselName;
        if (vesselRegistration !== null) existing.vesselRegistration = vesselRegistration;
        return sanitizeUser(existing);
      }

      const newUser = {
        id: crypto.randomUUID(),
        fullName: String(fullName).trim(),
        email: normalizedEmail,
        passwordHash,
        role,
        status,
        vesselName: vesselName ? String(vesselName).trim() : null,
        vesselRegistration: vesselRegistration
          ? String(vesselRegistration).trim().toUpperCase()
          : null,
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
      };
      db.users.push(newUser);
      return sanitizeUser(newUser);
    });
  }

  async function updateUserProfile(userId, { fullName, vesselName, vesselRegistration, preferences }) {
    return mutateDb((db) => {
      const user = db.users.find((u) => u.id === userId);
      if (!user) return null;
      if (fullName && String(fullName).trim().length >= 2) {
        user.fullName = String(fullName).trim();
      }
      if (vesselName !== undefined) {
        user.vesselName = vesselName ? String(vesselName).trim() : null;
      }
      if (vesselRegistration !== undefined) {
        user.vesselRegistration = vesselRegistration
          ? String(vesselRegistration).trim().toUpperCase()
          : null;
      }
      if (preferences && typeof preferences === 'object') {
        user.preferences = {
          ...(user.preferences || {}),
          smsAlerts: Boolean(preferences.smsAlerts),
          emailDigests: Boolean(preferences.emailDigests),
          soundAlarm: Boolean(preferences.soundAlarm),
          units: preferences.units === 'metric' ? 'metric' : 'nautical',
        };
      }
      return sanitizeUser(user);
    });
  }

  async function updateUserRoleAndStatus(userId, { role, status, actorName }) {
    return mutateDb((db) => {
      const user = db.users.find((u) => u.id === userId);
      if (!user) return null;
      if (role && Object.values(ROLES).includes(role)) {
        user.role = role;
      }
      if (status && Object.values(ACCOUNT_STATUS).includes(status)) {
        user.status = status;
        if (status !== ACCOUNT_STATUS.ACTIVE) {
          db.sessions = db.sessions.filter((s) => s.userId !== user.id);
        }
      }
      db.activityLog.unshift({
        id: `ACT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        type: 'role_updated',
        title: 'Permissions Updated',
        detail: `${user.fullName} updated to ${user.role} (${user.status}) by ${actorName || 'Admin'}`,
        refId: user.email,
        timestamp: new Date().toISOString(),
        dataOrigin: 'live',
      });
      return sanitizeUser(user);
    });
  }

  async function listBoats() {
    const db = await readDb();
    return db.boats;
  }

  async function createBoat({
    name,
    registrationId,
    captain,
    region,
    lat = 12.86,
    lng = 74.68,
    deviceModel = 'BlueBeacon AIS-S2',
    ownerId,
  }) {
    return mutateDb((db) => {
      const id = `BB-${Math.floor(600 + Math.random() * 399)}`;
      const boat = {
        id,
        name: String(name).trim(),
        registrationId: String(registrationId).trim().toUpperCase(),
        captain: String(captain).trim(),
        region: String(region || 'Mangaluru West Sector').trim(),
        lat: Number(lat) || 12.86,
        lng: Number(lng) || 74.68,
        speedKnots: 0,
        headingDeg: 0,
        commStatus: 'Online',
        deviceModel: String(deviceModel).trim(),
        batteryPct: 100,
        signalStrength: 'Strong (-66 dBm)',
        lastReportedAt: new Date().toISOString(),
        riskStatus: 'Normal',
        ownerId,
        dataOrigin: 'live',
      };
      db.boats.unshift(boat);
      db.activityLog.unshift({
        id: `ACT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        type: 'boat_registered',
        title: 'New Boat Registered',
        detail: `${boat.name} (${boat.id}) registered in ${boat.region}`,
        refId: boat.id,
        timestamp: boat.lastReportedAt,
        dataOrigin: 'live',
      });
      return boat;
    });
  }

  async function updateBoat(boatId, patch) {
    return mutateDb((db) => {
      const boat = db.boats.find((b) => b.id === boatId);
      if (!boat) return null;
      if (patch.name) boat.name = String(patch.name).trim();
      if (patch.region) boat.region = String(patch.region).trim();
      if (patch.deviceModel) boat.deviceModel = String(patch.deviceModel).trim();
      if (patch.commStatus) boat.commStatus = patch.commStatus;
      boat.lastReportedAt = new Date().toISOString();
      return boat;
    });
  }

  async function listSosEvents() {
    const db = await readDb();
    return db.sosEvents;
  }

  async function createSosEvent({ boatId, boatName, region, lat, lng, priority = 'Critical', reason, ownerId }) {
    return mutateDb((db) => {
      const event = {
        id: `SOS-${Math.floor(9100 + Math.random() * 899)}`,
        boatId,
        boatName,
        region: region || 'Coastal Sector',
        lat: Number(lat) || 12.88,
        lng: Number(lng) || 74.64,
        triggeredAt: new Date().toISOString(),
        status: 'Active',
        priority,
        reason: String(reason || 'Manual SOS beacon distress activation').trim(),
        assignedOfficer: 'Pending Assignment',
        notes: 'Distress packet logged by BlueBeacon server.',
        ownerId: ownerId || null,
        dataOrigin: 'live',
      };
      db.sosEvents.unshift(event);
      db.activityLog.unshift({
        id: `ACT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        type: 'sos_triggered',
        title: 'SOS Alert Triggered',
        detail: `${event.id} raised for ${event.boatName} (${event.boatId})`,
        refId: event.id,
        timestamp: event.triggeredAt,
        dataOrigin: 'live',
      });
      return event;
    });
  }

  async function updateSosStatus(sosId, { status, assignedOfficer, notes, actorName }) {
    return mutateDb((db) => {
      const event = db.sosEvents.find((e) => e.id === sosId);
      if (!event) return null;
      event.status = status;
      if (assignedOfficer !== undefined) event.assignedOfficer = assignedOfficer;
      if (notes !== undefined) event.notes = notes;
      event.updatedAt = new Date().toISOString();

      db.activityLog.unshift({
        id: `ACT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        type: 'sos_status',
        title: 'Alert Status Changed',
        detail: `${event.id} marked ${status} by ${actorName}`,
        refId: event.id,
        timestamp: event.updatedAt,
        dataOrigin: 'live',
      });
      return event;
    });
  }

  async function listFeedback(userId = null) {
    const db = await readDb();
    if (userId) {
      return db.feedbackReports.filter((f) => f.userId === userId);
    }
    return db.feedbackReports;
  }

  async function findFeedbackById(feedbackId) {
    const db = await readDb();
    return db.feedbackReports.find((f) => f.id === feedbackId) || null;
  }

  async function createFeedback({ userId, authorName, authorRole, category, subject, description }) {
    return mutateDb((db) => {
      const item = {
        id: `FB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        userId,
        authorName,
        authorRole,
        category,
        subject: String(subject).trim(),
        description: String(description).trim(),
        status: 'Submitted',
        createdAt: new Date().toISOString(),
      };
      db.feedbackReports.unshift(item);
      db.activityLog.unshift({
        id: `ACT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        type: 'feedback',
        title: 'Report Submitted',
        detail: `${item.subject} (${item.category}) by ${authorName}`,
        refId: item.id,
        timestamp: item.createdAt,
        dataOrigin: 'live',
      });
      return item;
    });
  }

  async function deleteFeedback(feedbackId, actorName = 'User') {
    return mutateDb((db) => {
      const index = db.feedbackReports.findIndex((f) => f.id === feedbackId);
      if (index === -1) return null;
      const [removed] = db.feedbackReports.splice(index, 1);
      db.activityLog.unshift({
        id: `ACT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        type: 'feedback_deleted',
        title: 'Report Deleted',
        detail: `${removed.subject} (${removed.id}) deleted by ${actorName}`,
        refId: removed.id,
        timestamp: new Date().toISOString(),
        dataOrigin: 'live',
      });
      return removed;
    });
  }

  async function getReadNotificationIds(userId) {
    const db = await readDb();
    return Array.isArray(db.readNotificationsByUser[userId])
      ? db.readNotificationsByUser[userId]
      : [];
  }

  async function markNotificationsRead(userId, ids = []) {
    return mutateDb((db) => {
      const current = new Set(
        Array.isArray(db.readNotificationsByUser[userId])
          ? db.readNotificationsByUser[userId]
          : []
      );
      for (const id of ids) {
        current.add(id);
      }
      db.readNotificationsByUser[userId] = [...current];
      return db.readNotificationsByUser[userId];
    });
  }

  async function listActivity() {
    const db = await readDb();
    return db.activityLog.slice(0, 30);
  }

  async function getPlatformSettings() {
    const db = await readDb();
    return db.platformSettings;
  }

  async function updatePlatformSettings(patch) {
    return mutateDb((db) => {
      db.platformSettings = {
        ...db.platformSettings,
        heartbeatIntervalSec: Number(patch.heartbeatIntervalSec) || db.platformSettings.heartbeatIntervalSec,
        delayedThresholdMin: Number(patch.delayedThresholdMin) || db.platformSettings.delayedThresholdMin,
        autoDispatchEnabled:
          typeof patch.autoDispatchEnabled === 'boolean'
            ? patch.autoDispatchEnabled
            : db.platformSettings.autoDispatchEnabled,
        weatherFeedSource: patch.weatherFeedSource
          ? String(patch.weatherFeedSource).trim()
          : db.platformSettings.weatherFeedSource,
        updatedAt: new Date().toISOString(),
      };
      return db.platformSettings;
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
    provisionUserWithRole,
    updateUserProfile,
    updateUserRoleAndStatus,
    listBoats,
    createBoat,
    updateBoat,
    listSosEvents,
    createSosEvent,
    updateSosStatus,
    listFeedback,
    findFeedbackById,
    createFeedback,
    deleteFeedback,
    getReadNotificationIds,
    markNotificationsRead,
    listActivity,
    getPlatformSettings,
    updatePlatformSettings,
  };
}
