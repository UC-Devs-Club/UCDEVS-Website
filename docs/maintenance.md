# Maintenance

## Updating dependencies

Do this in each app (`frontend/`, `backend/`):

```bash
npm outdated                 # see what's behind
npm update                   # in-range (minor/patch) updates
npm audit                    # check for known vulnerabilities; `npm audit fix` for safe fixes
```

Then check that nothing broke:

```bash
# frontend
npm run lint && npx tsc --noEmit && npm run build
# backend
npm run type-check && npm test && npm run build
# both, in Docker
docker compose build --pull --no-cache frontend backend && docker compose up -d
curl -s localhost:9000/api/health    # {"status":"ok"}
```

### Pinned versions and why

| Package | Pinned to | Reason |
|---|---|---|
| `next`, `eslint-config-next` | exact version, e.g. `16.5.2` | Keep these two on the **same** version. Upgrade them together with `npm install next@X eslint-config-next@X --save-exact`, and check the Next.js release notes first |
| `react`, `react-dom` | exact version | Upgrade them together |
| `typescript` (frontend) | `^5` | `eslint-config-next` requires TypeScript below 6.1. Move to 7 only once it supports it (check with `npm view eslint-config-next peerDependencies`). The backend already uses TypeScript 7 |
| `eslint` (frontend) | `^9` | ESLint 10 isn't confirmed to work with the Next.js lint plugins yet |
| `@types/node` (frontend) | `^22` | Matches the Node version in the Docker images |

If you change the Node version in the Dockerfiles, update `@types/node` in both apps to match.

### Update log

| Date | Change |
|---|---|
| 2026-12-17 | Backend: added `zod`, `sharp` and `vitest` for the event sync and banners |
| 2026-12-17 | Next 16.4.0 → 16.5.2, React 19.3.0 → 19.3.1, Tailwind 4.3.5, `@types/node` 20 → 22 (frontend). Patch updates and `npm audit fix` in the backend (body-parser, qs). Both apps at 0 vulnerabilities. Docker images rebuilt with `--pull` |

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Site shows "placeholder" events | The API is unreachable or blocked by CORS. Check the API is running, that `NEXT_PUBLIC_BACKEND_URL` is correct, and that the site's origin (including the port) is in `FRONTEND_ORIGIN` |
| Changed `NEXT_PUBLIC_BACKEND_URL` but nothing changed | It's baked in at build time. Rebuild the frontend (`docker compose build frontend`) or restart `npm run dev` |
| Build fails: can't find a `.woff2` | A `@fontsource-variable` update renamed its files. Update the paths in `frontend/src/app/layout.tsx` |
| `npm warn install-scripts … esbuild / unrs-resolver` | npm is blocking install scripts by default. This is harmless. Approve them with `npm install-scripts approve <pkg>` if you like |
| Port 3000 or 9000 already in use | Stop the other process, or `docker compose down`. The dev server moves to 3001 on its own, so add that to `FRONTEND_ORIGIN` |
| Bot logs `503` and keeps retrying | `EVENTS_SYNC_SECRET` isn't set in the backend's environment |
| The About or project dashboard is missing, or only partly there | Same as below: the backend (activity grid) or GitHub (everything else) couldn't be reached. Each part comes back on its own within minutes |
| A project page has no GitHub stats | GitHub couldn't be reached or rate-limited the site (logged as `[github] …`). It retries within minutes; set `GITHUB_TOKEN` if it keeps happening |
| A project shows its plain `event` text instead of the linked event | The backend didn't know that `eventId` or couldn't be reached (logged as `[events] …`). Check the ID with `curl <backend>/api/events/<id>`, and that `BACKEND_INTERNAL_URL` is right in Docker |
| Build fails with `collaborators "x" not found` | The project lists a partner that has no folder in `frontend/content/partners/` |
| Bot logs `400` | The bot and the website disagree on the contract. Compare the two `events.v1.ts` files |
| Event shows without a banner | Check `docker compose logs backend` for `[banners]`. Common causes: the image host isn't in `BANNER_HOSTS`, the file is over `MAX_BANNER_MB`, or a network error. It retries on the next sync |
| Backend won't start: `EVENTS_SYNC_SECRET must be at least 32 characters` | Generate one with `openssl rand -hex 32` |
| Bot logs `401` | `EVENTS_SYNC_SECRET` differs between the backend and the bot, or the server clocks are more than 5 minutes apart |
| A hydration error in the browser console | Usually invalid HTML nesting, e.g. a `<form>` inside a `<p>`. Next.js prints the component tree |

## Housekeeping

- **`frontend/AGENTS.md`** is written by `next dev`, which re-adds it if you remove it. Commit it.
- **`.claude/launch.json`** holds the dev-server config for the Claude desktop app's preview pane.
- **`tsconfig.tsbuildinfo`** and **`.next/`** are build caches. You can delete them at any time.
