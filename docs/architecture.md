# Architecture

```
            ┌──────────────── docker compose ────────────────┐
 Browser ──▶│ frontend (Next.js, :3000)                      │
    │       │                                                │
    └──────▶│ backend (Express, :9000)  ◀── discord-bot      │◀── Discord gateway
   GET /api/events                POST /api/events/sync      │
            └────────────────────────────────────────────────┘
```

## Pieces

| Piece | Where | What it does |
|---|---|---|
| **Frontend** | `frontend/` | Next.js App Router site. Every page is prerendered as static HTML at build time. The events list is fetched **in the browser** from the API, so it updates without a rebuild. |
| **Backend** | `backend/` | Express API. Serves `GET /api/events` and `GET /api/health`. Events come from `backend/src/data/events.json` for now. |
| **Discord bot** | [separate repo](https://github.com/UC-Devs-Club/discord-bot) | Watches the Discord server's scheduled events and pushes the full list to `POST /api/events/sync`. Each request is signed with a shared secret. It's optional, and the backend endpoint for it isn't built yet (see [Backend](backend.md#planned-discord-event-sync)). |

## Request flow for events

1. The browser loads a static page, e.g. `/`, from the frontend.
2. `EventsBrief` (a client component) calls `fetchEvents()` in `frontend/src/lib/api.ts`. That function calls `GET ${NEXT_PUBLIC_BACKEND_URL}/api/events`.
3. The backend reads the event data, sorts it by date and returns `{ events: ClubEvent[] }`.
4. If the request fails (API down, or blocked by CORS), the frontend shows `fallbackEvents` from `site.ts`, along with a note saying they're placeholders.

The browser calls the API directly, so:
- `NEXT_PUBLIC_BACKEND_URL` must be an address **the visitor's browser** can reach, not a Docker-internal hostname.
- The backend's `FRONTEND_ORIGIN` must list the site's origin, or CORS blocks the request.

## Shared types

`ClubEvent` is defined in two places that must stay in sync:

- `frontend/src/lib/site.ts`
- `backend/src/routes/events.ts`

If you change one, change the other. If more types get shared later, move them into a small shared package.

## Design decisions

- **Static pages and client-side events:** pages are cheap to host and cache, and the event list can change without a redeploy.
- **Content in one file:** site copy, navigation, socials and fallback data all live in `frontend/src/lib/site.ts`, so non-developers can edit copy without touching components.
- **Self-hosted fonts:** fonts load from `node_modules`, so Docker builds work offline and never call Google Fonts.
- **Discord bot as a separate project:** the bot can grow new features (commands, roles, reminders) without changing the website. The two are linked only by the versioned sync contract.
