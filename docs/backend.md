# Backend

Express 5 and TypeScript (ES modules, `NodeNext`). Entry point: `backend/src/index.ts`.

## Configuration

Settings are environment variables, read from `backend/.env` in development:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `9000` | Listen port |
| `FRONTEND_ORIGIN` | `http://localhost:3000` | Comma-separated list of origins allowed by CORS |
| `EVENTS_SYNC_SECRET` | — | Shared with the Discord bot to sign `POST /api/events/sync`. Not used yet (see [Planned](#planned-discord-event-sync)) |

## API

### `GET /api/health`

Returns `200 {"status":"ok"}`. Use it for container health checks.

### `GET /api/events`

Returns every event, sorted by date (ascending):

```json
{ "events": [ { "id": "git-workshop", "title": "Intro to Git & GitHub", "date": "2026-10-21", "time": "5:30 pm", "location": "TBC", "description": "…", "link": "#" } ] }
```

It reads `src/data/events.json` on every request, so edits show up without a restart. The build copies `src/data` into `dist/data`.

### `ClubEvent`

| Field | Type | Notes |
|---|---|---|
| `id` | string | Unique, stable |
| `title` | string | |
| `date` | string | `YYYY-MM-DD` |
| `time` | string? | Display text, e.g. `5:30 pm` |
| `location` | string | |
| `description` | string | |
| `link` | string? | RSVP or details link. The frontend shows an RSVP button when this is set |

This type is defined twice, in `backend/src/routes/events.ts` and `frontend/src/lib/site.ts`. Keep the two in sync.

## Adding an endpoint

1. Create a router in `src/routes/<name>.ts` and export it as the default.
2. Mount it in `src/index.ts` with `app.use('/api/<name>', router)`.
3. Imports between files need a `.js` extension, e.g. `./routes/events.js`, because the build uses `NodeNext` module resolution.

## Planned: Discord event sync

> **Not built yet.** `docker-compose.yml` and `.env.example` are already set up for the Discord bot. But the backend has no `/api/events/sync` route, so if the bot is turned on, every request it sends gets a `404`.

What needs building (the full contract is in the bot repo's `plan.md`, section 4):

1. **`POST /api/events/sync`**
   - Read the raw request body (`express.raw` on this route).
   - Check the `X-UCDEVS-Timestamp` and `X-UCDEVS-Signature` headers. The signature is `sha256=` followed by the hex HMAC-SHA256, computed with `EVENTS_SYNC_SECRET` over `${timestamp}.${rawBody}`.
   - Compare signatures with `crypto.timingSafeEqual`, and reject requests whose timestamp is more than 5 minutes off.
   - Check the body against the v1 schema, then replace the stored Discord events with the new list.
   - Responses: `200 {accepted}`, `400` for a body that doesn't match the schema, `401` for a bad signature.
2. **Banners**
   - Download each `imageUrl` (10 MB maximum, `image/*` only).
   - Convert with `sharp` to 1600px-wide WebP and save under `media/events/`.
   - Serve `media/` with `express.static`, and delete images for events that are no longer in the list.
3. **Storage**
   - Replace `events.json` with SQLite or an atomically written JSON file.
   - Keep a hand-edited overrides file, merged on top.
4. **`ClubEvent` changes**
   - Add `image?` and `endsAt?`.
   - Fill in `date` and `time` from `startsAt`, converted to Australia/Canberra time.
5. **Compose**
   - Add a volume for the stored events and `media/`.
