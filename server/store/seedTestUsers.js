import { ACCOUNT_STATUS, ROLES } from '../config.js';

/**
 * Non-production test accounts used for local development and one-click UI autofill.
 * Passwords here are strictly for local testing and are never seeded in production.
 */
export const LOCAL_TEST_ACCOUNTS = Object.freeze([
  {
    fullName: 'Harbor Master',
    email: 'admin@bluebeacon.org',
    password: 'Strong!Password123',
    role: ROLES.ADMIN,
  },
  {
    fullName: 'Officer Maya',
    email: 'officer@bluebeacon.org',
    password: 'Strong!Password123',
    role: ROLES.OFFICER,
  },
  {
    fullName: 'Capt. Aarav',
    email: 'captain@vessel.org',
    password: 'Strong!Password123',
    role: ROLES.FISHERMAN,
    vesselName: 'FV Sea Horizon',
    vesselRegistration: 'IND-KA-4492',
  },
]);

/**
 * Ensures local testing accounts exist in the store without overwriting existing users.
 */
export async function ensureTestUsers(store) {
  let createdCount = 0;

  for (const account of LOCAL_TEST_ACCOUNTS) {
    const existing = await store.findUserByEmail(account.email);
    if (existing) continue;

    if (account.role === ROLES.ADMIN) {
      await store.provisionAdmin({
        fullName: account.fullName,
        email: account.email,
        password: account.password,
      });
    } else {
      await store.provisionUserWithRole({
        fullName: account.fullName,
        email: account.email,
        password: account.password,
        role: account.role,
        status: ACCOUNT_STATUS.ACTIVE,
        vesselName: account.vesselName || null,
        vesselRegistration: account.vesselRegistration || null,
      });
    }
    createdCount += 1;
  }

  return createdCount;
}
