import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../server/app.js';

let server;
let baseUrl;
let tempDir;
let store;

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'X-BlueBeacon-Client': 'web-auth-v1',
};

function extractCookie(setCookieHeader) {
  if (!setCookieHeader) return '';
  const first = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
  return first.split(';')[0];
}

beforeAll(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'bluebeacon-test-'));
  const dbPath = path.join(tempDir, 'db.json');
  const created = createApp({ dbPath, rateLimitMax: 200 });
  store = created.store;

  await new Promise((resolve) => {
    server = created.app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

afterAll(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (tempDir) {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

describe('BlueBeacon authentication & RBAC server', () => {
  it('rejects public registration requesting admin role with 403', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        fullName: 'Malicious User',
        email: 'hacker@example.com',
        password: 'StrongPassword!123',
        role: 'admin',
        acceptedTerms: true,
      }),
    });
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toBe('ROLE_NOT_PUBLIC');
  });

  it('registers fisherman immediately, sets HttpOnly session cookie, and enforces RBAC', async () => {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        fullName: 'Capt. Meera Nair',
        email: 'meera@vessel.org',
        password: 'StrongPassword!123',
        role: 'fisherman',
        vesselName: 'FV Coastal Star',
        vesselRegistration: 'IND-KL-901',
        acceptedTerms: true,
      }),
    });

    expect(regRes.status).toBe(201);
    const setCookie = regRes.headers.get('set-cookie');
    expect(setCookie).toContain('HttpOnly');
    const cookie = extractCookie(setCookie);

    const regData = await regRes.json();
    expect(regData.authenticated).toBe(true);
    expect(regData.user.role).toBe('fisherman');

    // Fisherman can access vessel-status
    const vesselRes = await fetch(`${baseUrl}/api/protected/vessel-status`, {
      headers: { Cookie: cookie },
    });
    expect(vesselRes.status).toBe(200);

    // Fisherman CANNOT access officer alerts-queue or admin users
    const alertsRes = await fetch(`${baseUrl}/api/protected/alerts-queue`, {
      headers: { Cookie: cookie },
    });
    expect(alertsRes.status).toBe(403);

    const adminRes = await fetch(`${baseUrl}/api/protected/admin/users`, {
      headers: { Cookie: cookie },
    });
    expect(adminRes.status).toBe(403);

    // Logout revokes session
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { ...DEFAULT_HEADERS, Cookie: cookie },
    });
    expect(logoutRes.status).toBe(200);

    const afterLogoutRes = await fetch(`${baseUrl}/api/protected/permissions`, {
      headers: { Cookie: cookie },
    });
    expect(afterLogoutRes.status).toBe(401);
  });

  it('creates officer accounts in pending_approval and blocks login until admin approves', async () => {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        fullName: 'Officer Vikram Rao',
        email: 'vikram@coastwatch.org',
        password: 'StrongPassword!123',
        role: 'officer',
        acceptedTerms: true,
      }),
    });

    expect(regRes.status).toBe(201);
    const regData = await regRes.json();
    expect(regData.requiresApproval).toBe(true);
    expect(regData.authenticated).toBe(false);
    expect(regData.user.status).toBe('pending_approval');

    // Officer cannot log in yet
    const blockedLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        email: 'vikram@coastwatch.org',
        password: 'StrongPassword!123',
      }),
    });
    expect(blockedLogin.status).toBe(403);
    const blockedData = await blockedLogin.json();
    expect(blockedData.error).toBe('ACCOUNT_PENDING_APPROVAL');

    // Provision admin server-side, login, and approve officer
    await store.provisionAdmin({
      fullName: 'Harbor Admin',
      email: 'admin@bluebeacon.org',
      password: 'AdminPassword!123',
    });

    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        email: 'admin@bluebeacon.org',
        password: 'AdminPassword!123',
      }),
    });
    expect(adminLogin.status).toBe(200);
    const adminCookie = extractCookie(adminLogin.headers.get('set-cookie'));

    const approveRes = await fetch(`${baseUrl}/api/protected/admin/approve-officer`, {
      method: 'POST',
      headers: { ...DEFAULT_HEADERS, Cookie: adminCookie },
      body: JSON.stringify({ userId: regData.user.id }),
    });
    expect(approveRes.status).toBe(200);

    // Officer can now log in
    const officerLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        email: 'vikram@coastwatch.org',
        password: 'StrongPassword!123',
      }),
    });
    expect(officerLogin.status).toBe(200);
    const officerCookie = extractCookie(officerLogin.headers.get('set-cookie'));

    const alertsRes = await fetch(`${baseUrl}/api/protected/alerts-queue`, {
      headers: { Cookie: officerCookie },
    });
    expect(alertsRes.status).toBe(200);
  });

  it('supports password reset token lifecycle and invalidates old password', async () => {
    const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({ email: 'meera@vessel.org' }),
    });
    expect(forgotRes.status).toBe(200);

    const resetTokenResult = await store.createPasswordResetToken('meera@vessel.org');
    const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        token: resetTokenResult.rawToken,
        newPassword: 'UpdatedPassword!456',
      }),
    });
    expect(resetRes.status).toBe(200);

    const oldPassLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        email: 'meera@vessel.org',
        password: 'StrongPassword!123',
      }),
    });
    expect(oldPassLogin.status).toBe(401);

    const newPassLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        email: 'meera@vessel.org',
        password: 'UpdatedPassword!456',
      }),
    });
    expect(newPassLogin.status).toBe(200);
  });

  it('enforces server-side RBAC across dashboard boats, SOS status updates, and analytics', async () => {
    const fishermanLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        email: 'meera@vessel.org',
        password: 'UpdatedPassword!456',
      }),
    });
    expect(fishermanLogin.status).toBe(200);
    const fishermanCookie = extractCookie(fishermanLogin.headers.get('set-cookie'));

    // Fisherman can register a vessel and trigger SOS for it
    const boatRes = await fetch(`${baseUrl}/api/protected/boats`, {
      method: 'POST',
      headers: { ...DEFAULT_HEADERS, Cookie: fishermanCookie },
      body: JSON.stringify({
        name: 'FV Dawn Runner',
        registrationId: 'IND-KL-777',
        region: 'Kochi Offshore Zone',
      }),
    });
    expect(boatRes.status).toBe(201);
    const boatData = await boatRes.json();
    expect(boatData.boat.dataOrigin).toBe('live');

    const sosRes = await fetch(`${baseUrl}/api/protected/sos`, {
      method: 'POST',
      headers: { ...DEFAULT_HEADERS, Cookie: fishermanCookie },
      body: JSON.stringify({
        boatId: boatData.boat.id,
        reason: 'Engine stalled offshore',
      }),
    });
    expect(sosRes.status).toBe(201);
    const sosData = await sosRes.json();

    // Fisherman CANNOT update SOS response status or access fleet-wide analytics
    const forbiddenStatus = await fetch(
      `${baseUrl}/api/protected/sos/${sosData.alert.id}/status`,
      {
        method: 'PATCH',
        headers: { ...DEFAULT_HEADERS, Cookie: fishermanCookie },
        body: JSON.stringify({ status: 'Resolved' }),
      }
    );
    expect(forbiddenStatus.status).toBe(403);

    const forbiddenAnalytics = await fetch(`${baseUrl}/api/protected/analytics`, {
      headers: { Cookie: fishermanCookie },
    });
    expect(forbiddenAnalytics.status).toBe(403);

    // Rescue Officer CAN access analytics and update SOS response status
    const officerLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        email: 'vikram@coastwatch.org',
        password: 'StrongPassword!123',
      }),
    });
    expect(officerLogin.status).toBe(200);
    const officerCookie = extractCookie(officerLogin.headers.get('set-cookie'));

    const analyticsRes = await fetch(`${baseUrl}/api/protected/analytics?range=30d`, {
      headers: { Cookie: officerCookie },
    });
    expect(analyticsRes.status).toBe(200);

    const updateStatusRes = await fetch(
      `${baseUrl}/api/protected/sos/${sosData.alert.id}/status`,
      {
        method: 'PATCH',
        headers: { ...DEFAULT_HEADERS, Cookie: officerCookie },
        body: JSON.stringify({ status: 'Acknowledged', notes: 'Rescue craft alerted' }),
      }
    );
    expect(updateStatusRes.status).toBe(200);
    const updatedSos = await updateStatusRes.json();
    expect(updatedSos.alert.status).toBe('Acknowledged');

    // Verify all dashboard page endpoints respond 200 (no 404s)
    const officerGetEndpoints = [
      '/api/protected/dashboard?range=7d',
      '/api/protected/boats',
      '/api/protected/sos',
      '/api/protected/analytics?range=7d',
      '/api/protected/ai-insights',
      '/api/protected/notifications',
      '/api/protected/feedback',
    ];
    for (const ep of officerGetEndpoints) {
      const r = await fetch(`${baseUrl}${ep}`, { headers: { Cookie: officerCookie } });
      expect(r.status, `Expected 200 for ${ep}`).toBe(200);
    }
  });

  it('supports feedback submission and authorized deletion', async () => {
    const fishermanLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        email: 'meera@vessel.org',
        password: 'UpdatedPassword!456',
      }),
    });
    expect(fishermanLogin.status).toBe(200);
    const fishermanCookie = extractCookie(fishermanLogin.headers.get('set-cookie'));

    const submitRes = await fetch(`${baseUrl}/api/protected/feedback`, {
      method: 'POST',
      headers: { ...DEFAULT_HEADERS, Cookie: fishermanCookie },
      body: JSON.stringify({
        category: 'Device Hardware',
        subject: 'Beacon battery drain test',
        description: 'Observed quick battery drain during offshore check.',
      }),
    });
    expect(submitRes.status).toBe(201);
    const submitted = await submitRes.json();
    const reportId = submitted.report.id;

    // Another fisherman cannot delete someone else's report
    const otherFishermanReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        fullName: 'Capt. Arjun',
        email: 'arjun@vessel.org',
        password: 'StrongPassword!123',
        role: 'fisherman',
        acceptedTerms: true,
      }),
    });
    expect(otherFishermanReg.status).toBe(201);
    const otherCookie = extractCookie(otherFishermanReg.headers.get('set-cookie'));

    const forbiddenDelete = await fetch(`${baseUrl}/api/protected/feedback/${reportId}`, {
      method: 'DELETE',
      headers: { ...DEFAULT_HEADERS, Cookie: otherCookie },
    });
    expect(forbiddenDelete.status).toBe(403);

    // Author can delete their own report
    const deleteRes = await fetch(`${baseUrl}/api/protected/feedback/${reportId}`, {
      method: 'DELETE',
      headers: { ...DEFAULT_HEADERS, Cookie: fishermanCookie },
    });
    expect(deleteRes.status).toBe(200);
    const deleteBody = await deleteRes.json();
    expect(deleteBody.deletedId).toBe(reportId);

    const listRes = await fetch(`${baseUrl}/api/protected/feedback`, {
      headers: { Cookie: fishermanCookie },
    });
    expect(listRes.status).toBe(200);
    const listBody = await listRes.json();
    expect(listBody.reports.some((r) => r.id === reportId)).toBe(false);
  });
});
