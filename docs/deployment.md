# Deployment

The site runs as Docker containers managed by Docker Compose (`docker-compose.yml` at the repo root).

## Services

| Service | Image built from | Port | Notes |
|---|---|---|---|
| `frontend` | `frontend/Dockerfile` | 3000 | Next.js standalone server (`node server.js`) |
| `backend` | `backend/Dockerfile` | 9000 | Express, `node dist/index.js` |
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
| `EVENTS_SYNC_SECRET` | backend and bot | From the root `.env` |
| `DISCORD_TOKEN`, `DISCORD_GUILD_ID` | bot | From the root `.env` |

The root `.env` (copied from `.env.example`) is read by Compose itself. Each app's own `.env` or `.env.local` is only used in development and is kept out of images by `.dockerignore`.

## Production checklist

- [ ] Set `NEXT_PUBLIC_BACKEND_URL` to the public API address, then rebuild the frontend.
- [ ] Set `FRONTEND_ORIGIN` to the public site origin.
- [ ] Put a reverse proxy in front of ports 3000 and 9000 to handle TLS (e.g. Caddy, nginx, Traefik).
- [ ] Generate `EVENTS_SYNC_SECRET` with `openssl rand -hex 32`.
- [ ] Never commit `.env` files. They're in `.gitignore`.

## Discord bot

```bash
cp .env.example .env    # set COMPOSE_PROFILES=discord, EVENTS_SYNC_SECRET, DISCORD_TOKEN, DISCORD_GUILD_ID
docker compose up -d --build
docker compose logs -f discord-bot
```

- The bot pushes to `http://backend:9000/api/events/sync` over the internal network, so that endpoint never needs to be public.
- **That endpoint isn't built yet**, so until it is, the bot's requests return 404. See [Backend → Planned](backend.md#planned-discord-event-sync).
- To pick up new bot commits: `docker compose build --no-cache discord-bot && docker compose up -d discord-bot`.
- To build from a local checkout instead of GitHub: `DISCORD_BOT_BUILD_CONTEXT=../discord-bot`.
- **Run only one copy per Discord server**, otherwise every update is sent twice.
