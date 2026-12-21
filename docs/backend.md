# Backend

Express 5 and TypeScript (ES modules, `NodeNext`).

```
src/
  index.ts              entry: load config, start the server, shut down cleanly on SIGTERM
  app.ts                createApp(config): store, banner service, routes (used by tests too)
  config.ts             environment variables → Config
  contract/events.v1.ts zod schema for the bot's sync payload (copy of the bot's)
  routes/events.ts      GET /api/events, /api/events/past, /api/events/:id, POST /api/events/sync
  lib/
    signature.ts        HMAC signing and checking
    store.ts            EventStore: synced Discord events, persisted to one JSON file
    banners.ts          BannerService: download, resize, save and clean up banners
    events.ts           ClubEvent type, Discord → ClubEvent conversion, overrides, sorting
  data/events.json      hand-written events (not from Discord)
test/                   vitest: signature, conversion, full sync flow
```

## Configuration

Settings are environment variables, read from `backend/.env` in development:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `9000` | Listen port |
| `FRONTEND_ORIGIN` | `http://localhost:3000` | Comma-separated list of origins allowed by CORS |
| `EVENTS_SYNC_SECRET` | — | Shared with the Discord bot. Must be at least 32 characters. **If it isn't set, the sync endpoint is turned off** and returns 503 |
| `DATA_DIR` | `./storage` | Writable folder for the event store, overrides and banners. `/app/storage` in Docker, on a volume |
| `BANNER_HOSTS` | `cdn.discordapp.com,media.discordapp.net` | Hosts banners may be downloaded from |
| `MAX_BANNER_MB` | `10` | Largest banner download accepted |
| `EVENTS_TIME_ZONE` | `Australia/Canberra` | Time zone used for event dates and times |

### What's in `DATA_DIR`

```
storage/
  events.json           Discord events from the last sync (written by the app)
  overrides.json        optional, hand-edited: per-event fixes (see below)
  media/events/*.webp   banners (written by the app)
```

Back up the whole folder if you want to keep `overrides.json`. Everything else is rebuilt by the bot's next sync.

## API

### `GET /api/health`

Returns `200 {"status":"ok"}`. Use it for container health checks.

### `GET /api/events`

Returns upcoming and current events, Discord and hand-written together, with overrides applied, sorted by start time:

```json
{ "events": [ {
  "id": "1300000000000000001", "title": "Hack Night", "date": "2027-02-24", "time": "6:30 pm",
  "startsAt": "2027-02-24T07:30:00.000Z", "endsAt": "2027-02-24T10:30:00.000Z",
  "location": "Building 11", "description": "…", "link": "https://discord.com/events/…",
  "image": "/media/events/1300000000000000001-bc6157c59546.webp", "source": "discord"
} ] }
```

- **Discord events** come from the last sync. Discord only sends events that are scheduled or happening now, so finished events drop off by themselves (and move to the archive, below).
- **Hand-written events** are read from `src/data/events.json` on every request. Ones dated before today (club time zone) move to `/past`. They're baked into the image, so changing them in production means rebuilding. The file starts empty (`[]`).

### `GET /api/events/past`

Finished events, newest first, in the same shape: archived Discord events plus hand-written events dated before today. `?limit=N` (default 50, at most 500). The site's Events page shows these under **Past events**.

**The archive:** when a sync drops an event that had already started, the store keeps it (with its banner) in `discord.archive`. An event dropped *before* it started was cancelled or deleted, so it's forgotten and its banner removed. If an archived event comes back in a later sync, it's current again. The newest 500 are kept.

### `GET /api/events/:id`

One event, current or past: `{ "event": ClubEvent, "past": boolean }`, or 404 if there's no such event or `overrides.json` hides it. The site uses this to link a project to the event it came from (a project's `eventId`).

### `ClubEvent`

| Field | Type | Notes |
|---|---|---|
| `id` | string | Unique and stable. For Discord events, the Discord event ID |
| `title` | string | |
| `date` | string | `YYYY-MM-DD`, in Canberra time |
| `time` | string? | Display text, e.g. `6:30 pm` |
| `startsAt`, `endsAt` | string? | UTC ISO 8601 (Discord events) |
| `location` | string | |
| `description` | string | |
| `link` | string? | RSVP or details link. For Discord events, the Discord event page |
| `image` | string? | Banner **path on the API**. The frontend prefixes it with `NEXT_PUBLIC_BACKEND_URL` |
| `source` | `'discord'` \| `'manual'` | |

This type is defined twice: in `backend/src/lib/events.ts` and in `frontend/src/lib/site.ts`. Keep the two in sync.

### `GET /media/events/<file>.webp`

Banner images, 1600px wide (smaller images are never enlarged), WebP format, metadata stripped. Each file name includes a hash of the source URL, so a new cover image gets a new name. That's why the files are cached for a year (`immutable`).

### `POST /api/events/sync`

Called by the Discord bot only. The payload is **contract v1**, defined in `src/contract/events.v1.ts`. It's a copy of `discord-bot/src/contract/events.v1.ts`, and the two must stay identical.

**Checks, in order:**

1. **The secret is configured**, or the endpoint returns `503`.
2. **The signature:**
   - `X-UCDEVS-Signature` must equal `sha256=` + hex HMAC-SHA256(`EVENTS_SYNC_SECRET`, `${X-UCDEVS-Timestamp}.${rawBody}`), compared in constant time.
   - The timestamp must be within 5 minutes of the server's clock.
   - Any failure returns `401`.
3. **The body:** JSON matching the v1 schema, at most 1 MB. Otherwise it returns `400` with the zod issues.

**What happens when the checks pass:**

- The list **replaces** all stored Discord events, so an event missing from the list has been deleted.
- An event whose `imageUrl` hasn't changed keeps its banner.
- A list whose `sentAt` is older than the one already applied is ignored, and the response is `200 {"accepted":0}`.
- Otherwise the endpoint returns `200 {"accepted": <count>}` straight away, and banners are processed **in the background** (see below).

The bot treats `400`, `401` and `503` differently: it doesn't retry `400` or `401`, and it does retry `503` and other 5xx responses.

## Banners

`BannerService` runs one pass at a time. A sync that arrives mid-pass queues exactly one more pass. Each pass does this:

1. **Download.** For each event with an `imageUrl` it doesn't have a banner for, it downloads the image, with these limits:
   - HTTPS only.
   - The host must be in `BANNER_HOSTS`.
   - Redirects aren't followed.
   - The content type must be `image/*`.
   - At most `MAX_BANNER_MB`, counted as the data arrives.
   - A 20-second timeout.
2. **Convert.** It resizes the image to 1600px wide and converts it to WebP with `sharp`. The file is written to a temporary name and then renamed, so it never appears half-written.
3. **Record.** It notes the file against the event, as long as the event still uses that image.
4. **Clean up.** It deletes any banner file that no stored event refers to. Archived (past) events count, so their banners stay.

A failed download is logged, and the event is still listed, just without an `image`. The next pass tries again. That happens on the bot's next sync (it resyncs every 15 minutes) and on backend startup.

## Overrides

`DATA_DIR/overrides.json` lets you fix or hide any event, from Discord or hand-written, without touching the source. Changes show up on the next request, with no restart.

```json
{
  "1300000000000000001": { "location": "Building 11, Room B12" },
  "git-workshop": { "hidden": true }
}
```

In Docker, edit it inside the volume:

```bash
docker compose exec backend vi /app/storage/overrides.json
```

If the file contains invalid JSON, it's ignored and an error is logged.

## Tests

```bash
npm test
```

| File | Covers |
|---|---|
| `signature.test.ts` | Matches the bot's signing; handles stale, missing and tampered requests |
| `events.test.ts` | Canberra date and time conversion (including rollover to the next day), overrides, sorting |
| `sync.test.ts` | The full flow against a local image server: banners resized to 1600px WebP, kept when unchanged, replaced when the image changes, deleted when the event goes, a refused image, a restart, an out-of-order list, overrides, and 401/400/503 responses |

## Adding an endpoint

1. Create a router in `src/routes/<name>.ts`.
2. Mount it in `createApp` (`src/app.ts`) **after** `app.use(express.json())`. The events router has to stay before it, because the sync route reads the raw body itself.
3. Imports between files need a `.js` extension, e.g. `./lib/store.js`, because the build uses `NodeNext` module resolution.
