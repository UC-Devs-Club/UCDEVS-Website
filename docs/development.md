# Development

## Setup

You'll need Node 22 or newer (the Docker images use Node 22) and npm 10 or newer.

```bash
cd backend  && cp .env.example .env        && npm install
cd frontend && cp .env.example .env.local  && npm install
```

**npm install scripts:** newer npm versions block install scripts until you approve them. You may see warnings about `esbuild` and `unrs-resolver`. Everything works without them, because their binaries come from optional platform packages. To silence the warnings, run `npm install-scripts approve <pkg>`.

## Running

| | Command | URL |
|---|---|---|
| API | `cd backend && npm run dev` (reloads on save) | http://localhost:9000 |
| Site | `cd frontend && npm run dev` | http://localhost:3000 |

If the site runs on a port other than 3000, add that origin to `FRONTEND_ORIGIN` in `backend/.env`, e.g. `http://localhost:3000,http://localhost:3001`. Otherwise CORS blocks the events request and the site shows placeholder events.

## Scripts

**frontend/**

| Script | Does |
|---|---|
| `npm run dev` | Dev server (Turbopack), plus the content build in watch mode |
| `npm run content` | Build `content/` into `src/generated/` and `public/generated/` (runs before dev, build and type-check) |
| `npm run build` | Production build (`.next/standalone`) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals and TypeScript rules) |
| `npm run type-check` | Type-check (builds content first, since the app imports it) |

**backend/**

| Script | Does |
|---|---|
| `npm run dev` | `tsx watch src/index.ts` |
| `npm run build` | Compile to `dist/` and copy `src/data` |
| `npm run start` | Run `dist/index.js` |
| `npm run type-check` | Type-check |
| `npm test` | Tests (vitest) |

**Before you push:** run `npm run lint`, `npm run type-check` and `npm run build` in `frontend/`, and `npm run type-check` and `npm test` in `backend/`. There's no CI yet, so these checks are the safety net.

## Common tasks

### Edit the About page

Everything on it comes from `frontend/src/lib/site.ts`:
- **`about`:** the mission text, and the photo's alt text and caption.
- **`aboutProfile`:** the GitHub handle, campus and email. Set `members` to a number to show a member count.
- **`team`:** the committee. The section stays hidden while the list is empty, so add `{ name, role, href? }` entries to show it.
- **`faqs`:** the questions and answers.

To change the photo, replace `frontend/src/assets/members.webp`. Strip any location data from it before committing, e.g. by re-saving it.

### Edit site copy, links or socials

Edit `frontend/src/lib/site.ts`. Components read everything from there. Items marked `TODO` are placeholders.

### Add a project

See [Content](content.md): copy the template folder, add images, write the description.

### Add a page

1. Create `frontend/src/app/<name>/page.tsx`. Start from `projects/page.tsx`: use `PageHeader` for the heading, or `PagePlaceholder` for an unfinished page.
2. Add `{ label, href: '/<name>', command: '<name>' }` to `navItems` in `site.ts`.

The navbar link, `ls`, `cd <name>` and Tab completion all pick up the new page automatically.

### Add a terminal command

The shell's logic lives in `frontend/src/lib/shell.ts`, separate from the UI in `Terminal.tsx`.

1. Add the name to `COMMANDS`. Tab completion uses this list.
2. Add a line to `HELP`.
3. Add a `case` to the `switch` in `run()`. It returns `{ output: string[] }`, plus `navigate: '/path'` to change page or `clear: true` to clear the log.

### Change events

- **Discord events:** create or edit them in the Discord server. The bot syncs them.
- **Events that aren't on Discord:** add them to `backend/src/data/events.json`, following the `ClubEvent` shape (see [Backend](backend.md#clubevent)).
- **Fixing or hiding any event without touching the source:** use `overrides.json` (see [Backend → Overrides](backend.md#overrides)).

### Test the sync locally

1. Set `EVENTS_SYNC_SECRET` in `backend/.env`.
2. Run the bot from `../discord-bot`, with `SITE_SYNC_URL=http://localhost:9000/api/events/sync` and the same secret.

Synced data is written to `backend/storage/`, which git ignores. Delete that folder to start fresh.

### Change colours or type

See [Frontend → Design system](frontend.md#design-system).

## Code conventions

- TypeScript strict mode in both apps. The frontend's `@/` path alias points to `frontend/src/`.
- Pages are server components by default. Add `'use client'` only where you need browser state, as in `Terminal.tsx` and `EventsBrief.tsx`.
- Use Tailwind classes in JSX. Only design tokens and the few shared utilities (`.display`, `.micro`, etc.) go in `globals.css`.
- Accessibility is required: visible focus, labelled controls, `aria-hidden` on decorative micrographics, and respect for `prefers-reduced-motion`.
- **The Next.js version is newer than most guides and AI training data.** Before using an unfamiliar API, check the docs in `frontend/node_modules/next/dist/docs/` (see `frontend/AGENTS.md`).
