/**
 * End to end: a signed sync from the "bot", banner download from a local image server,
 * resized WebP served from /media, and cleanup when the event goes away.
 */
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp, dataPaths, type App } from '../src/app.js';
import type { Config } from '../src/config.js';
import type { SyncPayloadV1 } from '../src/contract/events.v1.js';
import { sign } from '../src/lib/signature.js';

const SECRET = 'a'.repeat(64);
const quiet = { info() {}, warn() {}, error() {} };

let imageServer: Server;
let imageHost: string;
let png: Buffer;

let dataDir: string;
let ctx: App;
let api: Server;
let base: string;

beforeAll(async () => {
  png = await sharp({ create: { width: 3200, height: 1600, channels: 3, background: '#c8ff00' } }).png().toBuffer();
  imageServer = createServer((req, res) => {
    if (req.url?.startsWith('/img')) {
      res.writeHead(200, { 'content-type': 'image/png' }).end(png);
    } else if (req.url === '/html') {
      res.writeHead(200, { 'content-type': 'text/html' }).end('<p>nope</p>');
    } else {
      res.writeHead(404).end();
    }
  });
  await new Promise<void>((r) => imageServer.listen(0, '127.0.0.1', r));
  imageHost = `127.0.0.1:${(imageServer.address() as AddressInfo).port}`;
});

afterAll(() => {
  imageServer.close();
});

beforeEach(async () => {
  if (api) api.close();
  if (dataDir) await rm(dataDir, { recursive: true, force: true });
  dataDir = await mkdtemp(path.join(tmpdir(), 'ucdevs-sync-'));
  const config: Config = {
    port: 0,
    frontendOrigins: ['http://localhost:3000'],
    syncSecret: SECRET,
    dataDir,
    bannerHosts: [imageHost],
    maxBannerBytes: 10 * 1024 * 1024,
    timeZone: 'Australia/Canberra',
  };
  ctx = await createApp(config, { log: quiet });
  api = ctx.app.listen(0);
  await new Promise((r) => api.once('listening', r));
  base = `http://127.0.0.1:${(api.address() as AddressInfo).port}`;
});

function payload(events: Partial<SyncPayloadV1['events'][number]>[], sentAt = new Date().toISOString()): SyncPayloadV1 {
  return {
    version: 1,
    source: 'discord',
    guildId: '42',
    sentAt,
    events: events.map((e, i) => ({
      id: `ev${i}`,
      title: `Event ${i}`,
      description: '',
      startsAt: '2027-02-24T07:30:00.000Z',
      endsAt: null,
      location: 'Building 11',
      status: 'scheduled',
      imageUrl: null,
      url: `https://discord.com/events/42/ev${i}`,
      updatedAt: sentAt,
      ...e,
    })),
  };
}

function post(body: unknown, opts: { secret?: string; timestamp?: number } = {}) {
  const raw = JSON.stringify(body);
  const ts = opts.timestamp ?? Math.floor(Date.now() / 1000);
  return fetch(`${base}/api/events/sync`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-UCDEVS-Timestamp': String(ts),
      'X-UCDEVS-Signature': sign(opts.secret ?? SECRET, ts, raw),
    },
    body: raw,
  });
}

async function events() {
  const res = await fetch(`${base}/api/events`);
  return ((await res.json()) as { events: { id: string; image?: string; source?: string }[] }).events;
}

describe('GET /api/health', () => {
  it('reports when the last sync arrived', async () => {
    const before = (await (await fetch(`${base}/api/health`)).json()) as { status: string; lastSyncAt: string | null };
    expect(before).toMatchObject({ status: 'ok', lastSyncAt: null, events: 0 });
    const sentAt = new Date().toISOString();
    expect((await post(payload([{}], sentAt))).status).toBe(200);
    expect(await (await fetch(`${base}/api/health`)).json()).toMatchObject({ status: 'ok', lastSyncAt: sentAt, events: 1 });
  });
});

describe('POST /api/events/sync', () => {
  it('stores events and serves a resized WebP banner', async () => {
    const res = await post(payload([{ imageUrl: `http://${imageHost}/img/1.png` }, {}]));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ accepted: 2 });

    await ctx.banners.idle();
    const list = (await events()).filter((e) => e.source === 'discord');
    expect(list.map((e) => e.id)).toEqual(['ev0', 'ev1']);
    expect(list[0].image).toMatch(/^\/media\/events\/ev0-[0-9a-f]{12}\.webp$/);
    expect(list[1].image).toBeUndefined();

    const img = await fetch(base + list[0].image);
    expect(img.status).toBe(200);
    expect(img.headers.get('cache-control')).toContain('immutable');
    const meta = await sharp(Buffer.from(await img.arrayBuffer())).metadata();
    expect(meta).toMatchObject({ format: 'webp', width: 1600, height: 800 });
  });

  it('keeps the banner when the image is unchanged and deletes it when the event goes', async () => {
    const url = `http://${imageHost}/img/1.png`;
    await post(payload([{ imageUrl: url }]));
    await ctx.banners.idle();
    const dir = dataPaths(dataDir).banners;
    const [file] = await readdir(dir);

    await post(payload([{ imageUrl: url, title: 'Renamed' }]));
    await ctx.banners.idle();
    expect(await readdir(dir)).toEqual([file]);

    // New cover image → new file, old one removed
    await post(payload([{ imageUrl: `http://${imageHost}/img/2.png` }]));
    await ctx.banners.idle();
    const after = await readdir(dir);
    expect(after).toHaveLength(1);
    expect(after[0]).not.toBe(file);

    // Event removed → banner removed
    await post(payload([]));
    await ctx.banners.idle();
    expect(await readdir(dir)).toEqual([]);
    expect((await events()).filter((e) => e.source === 'discord')).toEqual([]);
  });

  it('keeps the event without a banner when the image is refused', async () => {
    await post(payload([
      { imageUrl: `http://${imageHost}/html` },
      { imageUrl: 'https://evil.example/x.png' },
    ]));
    await ctx.banners.idle();
    const list = (await events()).filter((e) => e.source === 'discord');
    expect(list).toHaveLength(2);
    expect(list.every((e) => e.image === undefined)).toBe(true);
  });

  it('survives a restart', async () => {
    await post(payload([{ imageUrl: `http://${imageHost}/img/1.png` }]));
    await ctx.banners.idle();
    const again = await createApp({ ...ctx_config() }, { log: quiet });
    expect(again.store.discord.events[0].banner?.file).toMatch(/\.webp$/);
  });

  it('ignores a list older than the one applied', async () => {
    await post(payload([{}, {}], '2027-01-02T00:00:00.000Z'));
    const res = await post(payload([], '2027-01-01T00:00:00.000Z'));
    expect(await res.json()).toEqual({ accepted: 0 });
    expect((await events()).filter((e) => e.source === 'discord')).toHaveLength(2);
  });

  it('applies overrides.json', async () => {
    await post(payload([{}, {}]));
    await writeFile(dataPaths(dataDir).overrides, JSON.stringify({ ev0: { hidden: true }, ev1: { location: 'Room 1' } }));
    const list = (await events()).filter((e) => e.source === 'discord') as { id: string; location?: string }[];
    expect(list).toEqual([expect.objectContaining({ id: 'ev1', location: 'Room 1' })]);
  });

  it('rejects bad signatures, stale timestamps and invalid bodies', async () => {
    expect((await post(payload([]), { secret: 'b'.repeat(64) })).status).toBe(401);
    expect((await post(payload([]), { timestamp: Math.floor(Date.now() / 1000) - 600 })).status).toBe(401);
    const unsigned = await fetch(`${base}/api/events/sync`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    expect(unsigned.status).toBe(401);
    expect((await post({ ...payload([]), version: 2 })).status).toBe(400);
    expect((await post(payload([{ startsAt: 'tomorrow' }]))).status).toBe(400);
  });

  it('is turned off without a secret', async () => {
    const off = await createApp({ ...ctx_config(), syncSecret: null }, { log: quiet });
    const server = off.app.listen(0);
    await new Promise((r) => server.once('listening', r));
    const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/events/sync`, { method: 'POST' });
    server.close();
    expect(res.status).toBe(503);
  });
});

function ctx_config(): Config {
  return {
    port: 0,
    frontendOrigins: [],
    syncSecret: SECRET,
    dataDir,
    bannerHosts: [imageHost],
    maxBannerBytes: 10 * 1024 * 1024,
    timeZone: 'Australia/Canberra',
  };
}

describe('past events', () => {
  const started = '2026-03-04T07:30:00.000Z';
  const later = '2026-03-05T00:00:00.000Z';

  async function past() {
    const res = await fetch(`${base}/api/events/past`);
    return ((await res.json()) as { events: { id: string; image?: string; source?: string }[] }).events;
  }

  it('archives an event that leaves the list after it started, banner and all', async () => {
    const url = `http://${imageHost}/img/1.png`;
    await post(payload([{ startsAt: started, imageUrl: url }, {}], '2026-03-04T08:00:00.000Z'));
    await ctx.banners.idle();
    const [file] = await readdir(dataPaths(dataDir).banners);

    // Discord drops the finished event; the future one stays.
    await post(payload([{ id: 'ev1' }], later));
    await ctx.banners.idle();

    expect((await events()).filter((e) => e.source === 'discord').map((e) => e.id)).toEqual(['ev1']);
    const archived = (await past()).filter((e) => e.source === 'discord');
    expect(archived.map((e) => e.id)).toEqual(['ev0']);
    expect(archived[0].image).toBe(`/media/events/${file}`);
    expect(await readdir(dataPaths(dataDir).banners)).toEqual([file]);
    expect((await fetch(base + archived[0].image)).status).toBe(200);
  });

  it("forgets an event removed before it started (cancelled)", async () => {
    await post(payload([{}], '2026-03-01T00:00:00.000Z'));
    await post(payload([], later));
    expect((await past()).filter((e) => e.source === 'discord')).toEqual([]);
  });

  it('brings an archived event back if it reappears', async () => {
    await post(payload([{ startsAt: started }], '2026-03-04T08:00:00.000Z'));
    await post(payload([], later));
    await post(payload([{ startsAt: started }], '2026-03-05T01:00:00.000Z'));
    expect((await past()).filter((e) => e.source === 'discord')).toEqual([]);
    expect((await events()).some((e) => e.id === 'ev0')).toBe(true);
  });

  it('moves manual events dated before today into past', async () => {
    // Whatever today is, each bundled sample event is on exactly one side of it.
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Canberra' }).format(new Date());
    const manualCurrent = (await events()).filter((e) => e.source === 'manual') as { date?: string }[];
    const manualPast = (await past()).filter((e) => e.source === 'manual') as { date?: string }[];
    expect(manualCurrent.every((e) => e.date! >= today)).toBe(true);
    expect(manualPast.every((e) => e.date! < today)).toBe(true);
  });

  it('serves one event by id, current or past, and 404s otherwise', async () => {
    await post(payload([{ startsAt: started }, {}], '2026-03-04T08:00:00.000Z'));
    await post(payload([{ id: 'ev1' }], later));

    const one = await fetch(`${base}/api/events/ev0`);
    expect(one.status).toBe(200);
    expect(await one.json()).toMatchObject({ event: { id: 'ev0', source: 'discord' }, past: true });

    expect(await (await fetch(`${base}/api/events/ev1`)).json()).toMatchObject({ event: { id: 'ev1' }, past: false });
    expect((await fetch(`${base}/api/events/nope`)).status).toBe(404);

    // Hidden by overrides.json means not found.
    await writeFile(dataPaths(dataDir).overrides, JSON.stringify({ ev0: { hidden: true } }));
    expect((await fetch(`${base}/api/events/ev0`)).status).toBe(404);
  });

  it('caps the archive', async () => {
    const { ARCHIVE_LIMIT } = await import('../src/lib/store.js');
    const many = Array.from({ length: ARCHIVE_LIMIT + 5 }, (_, i) => ({
      id: `old${i}`,
      startsAt: new Date(Date.parse('2025-01-01T00:00:00Z') + i * 3_600_000).toISOString(),
    }));
    await post(payload(many, '2026-01-01T00:00:00.000Z'));
    await post(payload([], '2026-01-02T00:00:00.000Z'));
    expect(ctx.store.archive).toHaveLength(ARCHIVE_LIMIT);
    // Newest kept
    expect(ctx.store.archive[0].id).toBe(`old${ARCHIVE_LIMIT + 4}`);
  });
});
