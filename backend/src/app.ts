import path from 'node:path';
import cors from 'cors';
import express from 'express';
import type { Config } from './config.js';
import { BannerService } from './lib/banners.js';
import { MEDIA_ROUTE } from './lib/events.js';
import { EventStore } from './lib/store.js';
import { createEventsRouter } from './routes/events.js';

export type App = { app: express.Express; store: EventStore; banners: BannerService };

/** Paths inside DATA_DIR. */
export function dataPaths(dataDir: string) {
  return {
    store: path.join(dataDir, 'events.json'),
    overrides: path.join(dataDir, 'overrides.json'),
    banners: path.join(dataDir, 'media', 'events'),
  };
}

export async function createApp(
  config: Config,
  opts: { fetch?: typeof globalThis.fetch; log?: Pick<Console, 'info' | 'warn' | 'error'> } = {},
): Promise<App> {
  const paths = dataPaths(config.dataDir);
  const store = new EventStore(paths.store);
  await store.load();

  const banners = new BannerService({
    dir: paths.banners,
    store,
    allowedHosts: config.bannerHosts,
    maxBytes: config.maxBannerBytes,
    fetch: opts.fetch,
    log: opts.log,
  });

  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.frontendOrigins }));

  // Docker health checks and `deploy.sh status`. `lastSyncAt` is when the Discord bot's last
  // event list arrived (null until the first one), so a copy that stopped getting events shows.
  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ status: 'ok', lastSyncAt: store.discord.syncedAt, events: store.discord.events.length });
  });

  // Banner file names change when the image does, so they can be cached forever.
  app.use(MEDIA_ROUTE, express.static(paths.banners, { immutable: true, maxAge: '365d', index: false }));

  // Before express.json(): /api/events/sync reads its own raw body to check the signature.
  app.use(
    '/api/events',
    createEventsRouter({
      store,
      banners,
      syncSecret: config.syncSecret,
      timeZone: config.timeZone,
      manualEventsFile: new URL('./data/events.json', import.meta.url),
      overridesFile: paths.overrides,
      log: opts.log,
    }),
  );

  app.use(express.json());
  // Mount new JSON routes here.

  return { app, store, banners };
}
