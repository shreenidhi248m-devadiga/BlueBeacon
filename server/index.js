import { CONFIG } from './config.js';
import { createApp } from './app.js';
import { ensureTestUsers } from './store/seedTestUsers.js';

const { app, store } = createApp({ dbPath: CONFIG.DB_PATH });

async function startServer() {
  if (!CONFIG.IS_PRODUCTION) {
    const seeded = await ensureTestUsers(store);
    if (seeded > 0) {
      console.info(`[BlueBeacon Auth] Seeded ${seeded} local testing account(s) (non-production only).`);
    }
  }

  app.listen(CONFIG.PORT, () => {
    console.info(`[BlueBeacon Auth] Listening on http://localhost:${CONFIG.PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[BlueBeacon Auth] Failed to start server:', err);
  process.exit(1);
});
