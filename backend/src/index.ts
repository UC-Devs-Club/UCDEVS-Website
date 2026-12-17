import 'dotenv/config';
import { createApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();
const { app, banners } = await createApp(config);

if (!config.syncSecret) {
  console.warn('EVENTS_SYNC_SECRET is not set: POST /api/events/sync is turned off (503).');
}

const server = app.listen(config.port, () => {
  console.log(`UC DEVS API listening on http://localhost:${config.port} (data: ${config.dataDir})`);
  // Retry any banners that failed before the last shutdown, and clear unused files.
  banners.schedule();
});

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 10_000).unref();
  });
}
