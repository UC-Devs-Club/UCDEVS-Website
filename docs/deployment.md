# Deployment

The site runs as Docker containers managed by Docker Compose (`docker-compose.yml` at the repo root).

## Services

| Service | Image built from | Port | Notes |
|---|---|---|---|
| `frontend` | `frontend/Dockerfile` | 3000 | Next.js standalone server (`node server.js`) |
| `backend` | `backend/Dockerfile` | 9000 | Express, `node dist/index.js`. Keeps synced events and banners in the `backend-storage` volume |
| `discord-bot` | GitHub `UC-Devs-Club/discord-bot#main` | none | Only runs with the `discord` profile. Talks to the backend over the internal network |

Both Dockerfiles use two stages on `node:22-alpine`: a build stage that runs `npm ci` and `npm run build`, then a slim runtime stage.

## Commands

```bash
docker compose up -d --build          # build and start (site + API)
docker compose ps                     # status
docker compose logs -f backend        # follow one service's logs
docker compose down                   # stop and remove containers

# full rebuild from fresh base images (e.g. after a dependency update)
docker compose build --pull --no-cache frontend backend
docker compose up -d
```

## Configuration

### Build-time values

`NEXT_PUBLIC_BACKEND_URL` is a build argument in the `frontend` service. Next.js **bakes it into the JavaScript at build time**, so changing it means rebuilding the frontend image. It must be the API's public address, the one visitors' browsers will reach: `http://localhost:9000` locally, or e.g. `https://api.ucdevs.example` in production.

### Runtime values

| Variable | Service | Notes |
|---|---|---|
| `PORT` | backend | 9000 |
| `FRONTEND_ORIGIN` | backend | The site's public origin(s), for CORS. Must match the address people visit |
| `EVENTS_SYNC_SECRET` | backend and bot | From the root `.env`. At least 32 characters; the backend won't start with a shorter one |
| `DATA_DIR` | backend | `/app/storage`, on the `backend-storage` volume |
| `DISCORD_TOKEN`, `DISCORD_GUILD_ID` | bot | From the root `.env` |
| `BACKEND_INTERNAL_URL` | frontend | `http://backend:9000`. Where the Next server itself calls the backend (a project's linked event). Falls back to `NEXT_PUBLIC_BACKEND_URL` |
| `GITHUB_TOKEN` | frontend | Optional, from the root `.env`. Raises GitHub's limit for repo stats and the GitHub dashboards from 60 to 5,000 requests an hour (the search-based issue lists from 10 to 30 a minute). Recommended once there are more than a handful of projects. A fine-grained token with no permissions is enough. Server-only, never baked into the JavaScript |

The root `.env` (copied from `.env.example`) is read by Compose itself. Each app's own `.env` or `.env.local` is only used in development and is kept out of images by `.dockerignore`.

## Data

The backend's `DATA_DIR` lives on the named volume `backend-storage`, so synced events, banners and `overrides.json` survive rebuilds.

- **Inspect it:** `docker compose exec backend ls -R /app/storage`
- **Start fresh:**
  1. Stop the backend and remove the volume: `docker compose rm -sf backend && docker volume rm ucdevs-website_backend-storage`.
  2. Start the backend again. The bot's next sync (within 15 minutes) refills the volume.
- **`docker compose down -v` deletes the volume**, including `overrides.json`.

## Production checklist

- [ ] Set `NEXT_PUBLIC_BACKEND_URL` to the public API address, then rebuild the frontend.
- [ ] Set `FRONTEND_ORIGIN` to the public site origin.
- [ ] Put a reverse proxy in front of ports 3000 and 9000 to handle TLS (e.g. Caddy, nginx, Traefik).
- [ ] Generate `EVENTS_SYNC_SECRET` with `openssl rand -hex 32`.
- [ ] Never commit `.env` files. They're in `.gitignore`.

## Club server (production and staging)

On the club's Proxmox server, two copies of the site run side by side, with one Discord bot feeding both. The full plan, including going public, is in `deployment-plan.md` (kept outside this repo); this is the part that lives in the repo.

| | Production | Staging | Bot |
|---|---|---|---|
| Folder | `/srv/ucdevs/prod` | `/srv/ucdevs/staging` | `/srv/ucdevs/bot` (a clone of `discord-bot`) |
| Branch | `main` | `staging` | bot `main` |
| Port | 8080 | 8081 | none |
| `.env` from | `deploy/env.prod.example` | `deploy/env.staging.example` | the bot's `.env.example`, "Server" section |

- **`compose.server.yml`** goes on top of `docker-compose.yml`. It adds a Caddy proxy (`deploy/Caddyfile`), the only published port: `/api` and `/media` go to the backend, everything else to the frontend, so each copy is one address (`SITE_URL`). It also adds health checks and restart policies, and puts the backend on the shared `ucdevs-internal` network as `prod-backend` / `staging-backend`.
- **The proxy blocks `POST /api/events/sync`** (404). The bot posts over `ucdevs-internal` instead. Staging also sends `X-Robots-Tag: noindex, nofollow`, and its build (`NEXT_PUBLIC_SITE_ENV=staging`) serves a `robots.txt` that blocks every crawler. Only production lists `/sitemap.xml`.
- **Each copy has its own `EVENTS_SYNC_SECRET`.** The bot holds both (`SYNC_PROD_SECRET`, `SYNC_STAGING_SECRET`) and sends every update to each, so staging shows the same real events as production.
- **`GET /api/health`** reports `lastSyncAt` (when the bot's last list arrived) and the event count. It's used by the health checks and `deploy.sh status`.

### deploy.sh

Run it on the server from a checkout, e.g. `/srv/ucdevs/prod/deploy.sh`:

```bash
./deploy.sh staging              # deploy the latest `staging`
./deploy.sh prod                 # deploy the latest `main`
./deploy.sh bot                  # deploy the bot's latest `main`
./deploy.sh prod 1a2b3c4         # roll back (or forward) to a commit
./deploy.sh status               # commits, health, last sync, bot logs, recent deploys
./deploy.sh logs staging         # follow one target's logs
```

For each deploy it:
1. Checks the `.env` (missing values, placeholders, a `SITE_URL` ending in `/`, short secrets, the bot's secrets matching each site's).
2. Refuses if the server checkout has local edits.
3. Fetches the commit, runs `docker compose up -d --build --wait` and waits for the health checks.
4. Logs the deploy to `/srv/ucdevs/deploy.log` and prints the rollback command.

A lock stops two deploys running at once. `UCDEVS_ROOT` changes the base folder (default `/srv/ucdevs`).

## Discord bot

```bash
cp .env.example .env    # set COMPOSE_PROFILES=discord, EVENTS_SYNC_SECRET, DISCORD_TOKEN, DISCORD_GUILD_ID
docker compose up -d --build
docker compose logs -f discord-bot
```

- The bot pushes to `http://backend:9000/api/events/sync` over the internal network, so that endpoint never needs to be public.
- If `EVENTS_SYNC_SECRET` isn't set, the backend answers the bot with 503 and the bot keeps retrying. See [Backend → sync](backend.md#post-apieventssync).
- To pick up new bot commits: `docker compose build --no-cache discord-bot && docker compose up -d discord-bot`.
- To build from a local checkout instead of GitHub: `DISCORD_BOT_BUILD_CONTEXT=../discord-bot`.
- **Run only one copy per Discord server**, otherwise every update is sent twice.
