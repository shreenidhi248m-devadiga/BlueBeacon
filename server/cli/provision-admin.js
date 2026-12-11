#!/usr/bin/env node
/**
 * Server-side CLI for provisioning BlueBeacon accounts
 * or approving pending Rescue / Monitoring Officer registrations.
 *
 * Usage:
 *   node server/cli/provision-admin.js create-admin --email admin@bluebeacon.org --name "Harbor Master" --password "Strong!Password123"
 *   node server/cli/provision-admin.js create-user --role fisherman --email captain@vessel.org --name "Capt. Aarav" --password "Strong!Password123" --vessel "FV Sea Horizon" --reg "IND-KA-4492"
 *   node server/cli/provision-admin.js create-user --role officer --email officer@bluebeacon.org --name "Officer Maya" --password "Strong!Password123"
 *   node server/cli/provision-admin.js approve-officer --email officer@bluebeacon.org
 */
import { ACCOUNT_STATUS, CONFIG, ROLES } from '../config.js';
import { createUserStore } from '../store/userStore.js';
import { validateEmail, validateFullName, validatePasswordStrength } from '../utils/validators.js';

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const val = rest[i + 1];
      flags[key] = val;
      i += 1;
    }
  }
  return { command, flags };
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  const store = createUserStore(CONFIG.DB_PATH);

  if (command === 'create-admin') {
    const emailErr = validateEmail(flags.email);
    const nameErr = validateFullName(flags.name);
    const passErr = validatePasswordStrength(flags.password);

    if (emailErr || nameErr || passErr) {
      console.error('Validation failed:');
      if (nameErr) console.error(`  --name: ${nameErr}`);
      if (emailErr) console.error(`  --email: ${emailErr}`);
      if (passErr) console.error(`  --password: ${passErr}`);
      process.exit(1);
    }

    const admin = await store.provisionAdmin({
      fullName: flags.name,
      email: flags.email,
      password: flags.password,
    });
    console.info(`Administrator provisioned: ${admin.email} (id: ${admin.id})`);
    return;
  }

  if (command === 'create-user') {
    const role = flags.role;
    if (!Object.values(ROLES).includes(role)) {
      console.error(`--role must be one of: ${Object.values(ROLES).join(', ')}`);
      process.exit(1);
    }

    const emailErr = validateEmail(flags.email);
    const nameErr = validateFullName(flags.name);
    const passErr = validatePasswordStrength(flags.password);

    if (emailErr || nameErr || passErr) {
      console.error('Validation failed:');
      if (nameErr) console.error(`  --name: ${nameErr}`);
      if (emailErr) console.error(`  --email: ${emailErr}`);
      if (passErr) console.error(`  --password: ${passErr}`);
      process.exit(1);
    }

    const created = await store.provisionUserWithRole({
      fullName: flags.name,
      email: flags.email,
      password: flags.password,
      role,
      status: ACCOUNT_STATUS.ACTIVE,
      vesselName: flags.vessel || null,
      vesselRegistration: flags.reg || null,
    });
    console.info(`User provisioned: ${created.email} (role: ${created.role}, status: ${created.status})`);
    return;
  }

  if (command === 'approve-officer') {
    const emailErr = validateEmail(flags.email);
    if (emailErr) {
      console.error(`--email: ${emailErr}`);
      process.exit(1);
    }
    const user = await store.findUserByEmail(flags.email);
    if (!user) {
      console.error(`No account found for ${flags.email}`);
      process.exit(1);
    }
    if (user.role !== 'officer') {
      console.error(`Account ${flags.email} has role "${user.role}", not "officer".`);
      process.exit(1);
    }
    const updated = await store.updateUserStatus(user.id, ACCOUNT_STATUS.ACTIVE);
    console.info(`Approved Rescue / Monitoring Officer: ${updated.email} (status: ${updated.status})`);
    return;
  }

  console.info(`BlueBeacon Server Provisioning CLI
Commands:
  create-admin --name "<Full Name>" --email <email> --password "<StrongPassword>"
  create-user  --role <fisherman|officer|admin> --name "<Full Name>" --email <email> --password "<StrongPassword>" [--vessel "<Name>" --reg "<ID>"]
  approve-officer --email <officer-email>
`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
