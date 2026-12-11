import { CONFIG } from './config.js';
import { createApp } from './app.js';

const { app } = createApp({ dbPath: CONFIG.DB_PATH });

app.listen(CONFIG.PORT, () => {
  console.info(`[BlueBeacon Auth] Listening on http://localhost:${CONFIG.PORT}`);
});
