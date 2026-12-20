import express, { Router } from 'express';
import { syncPayloadV1 } from '../contract/events.v1.js';
import { BannerService } from '../lib/banners.js';
import {
  applyOverrides,
  clubToday,
  readJson,
  sortEvents,
  toClubEvent,
  type ClubEvent,
  type Overrides,
} from '../lib/events.js';
import { SIGNATURE_HEADER, TIMESTAMP_HEADER, verifySignature } from '../lib/signature.js';
import type { EventStore } from '../lib/store.js';

export type EventsDeps = {
  store: EventStore;
  banners: BannerService;
  syncSecret: string | null;
  timeZone: string;
  /** Hand-written events (not from Discord). */
  manualEventsFile: string | URL;
  /** Per-event fixes; see Overrides. Optional file. */
  overridesFile: string;
  log?: Pick<Console, 'info' | 'warn' | 'error'>;
};

export function createEventsRouter(deps: EventsDeps): Router {
  const router = Router();
  const log = deps.log ?? console;

  /** Every event the site knows about, split into upcoming/current and past, with overrides applied. */
  async function loadEvents(): Promise<{ current: ClubEvent[]; past: ClubEvent[] }> {
    const [manual, overrides] = await Promise.all([
      readJson<ClubEvent[]>(deps.manualEventsFile, []),
      readJson<Overrides>(deps.overridesFile, {}).catch((err: unknown) => {
        log.error('[events] ignoring unreadable overrides file:', (err as Error).message);
        return {};
      }),
    ]);
    const toClub = (e: Parameters<typeof toClubEvent>[0]) => toClubEvent(e, deps.timeZone);
    const manualEvents = manual.map((e) => ({ ...e, source: 'manual' as const }));
    const today = clubToday(deps.timeZone);

    // Manual events have no sync to retire them, so they're past once their date has gone.
    const current = applyOverrides([...deps.store.discord.events.map(toClub), ...manualEvents.filter((e) => e.date >= today)], overrides);
    const past = applyOverrides([...deps.store.archive.map(toClub), ...manualEvents.filter((e) => e.date < today)], overrides);
    return { current: sortEvents(current), past: sortEvents(past).reverse() };
  }

  router.get('/', async (_req, res) => {
    res.json({ events: (await loadEvents()).current });
  });

  /** Finished events, newest first. ?limit=N (default 50, max 500). */
  router.get('/past', async (req, res) => {
    const limit = Math.min(Math.max(Number.parseInt(String(req.query.limit ?? ''), 10) || 50, 1), 500);
    res.json({ events: (await loadEvents()).past.slice(0, limit) });
  });

  /** One event, current or past, by id (what a project's `eventId` points at). */
  router.get('/:id', async (req, res) => {
    const { current, past } = await loadEvents();
    const event = [...current, ...past].find((e) => e.id === req.params.id);
    if (!event) {
      res.status(404).json({ error: 'no such event' });
      return;
    }
    res.json({ event, past: past.includes(event) });
  });

  // Called by the Discord bot only. It needs the exact bytes that were signed, so this
  // route parses the body itself; mount the router before any global express.json().
  router.post('/sync', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
    if (!deps.syncSecret) {
      res.status(503).json({ error: 'sync is not configured (EVENTS_SYNC_SECRET is not set)' });
      return;
    }

    const rawBody: Buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const check = verifySignature({
      secret: deps.syncSecret,
      timestamp: req.get(TIMESTAMP_HEADER),
      signature: req.get(SIGNATURE_HEADER),
      rawBody,
    });
    if (check !== 'ok') {
      log.warn(`[sync] rejected request from ${req.ip}: ${check}`);
      res.status(401).json({ error: `unauthorized (${check})` });
      return;
    }

    let json: unknown;
    try {
      json = JSON.parse(rawBody.toString('utf8'));
    } catch {
      res.status(400).json({ error: 'body is not valid JSON' });
      return;
    }

    const parsed = syncPayloadV1.safeParse(json);
    if (!parsed.success) {
      res.status(400).json({ error: 'body does not match contract v1', issues: parsed.error.issues });
      return;
    }

    const { guildId, sentAt, events } = parsed.data;
    const applied = await deps.store.replaceDiscordEvents(guildId, sentAt, events);
    if (!applied) {
      log.warn(`[sync] ignored a list sent at ${sentAt}: a newer one is already applied`);
      res.json({ accepted: 0 });
      return;
    }

    log.info(`[sync] applied ${events.length} event(s) from guild ${guildId}`);
    // Reply now; banners download in the background so the bot isn't kept waiting.
    deps.banners.schedule();
    res.json({ accepted: events.length });
  });

  return router;
}
