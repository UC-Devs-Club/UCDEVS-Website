# UC DEVS Website

The website for UC DEVS, the developer society at the University of Canberra. It's a Next.js frontend with a small Express API. Events come from the club's Discord server through the [UC DEVS Discord bot](https://github.com/UC-Devs-Club/discord-bot).

## Quick start

You'll need Node 22 or newer, npm 10 or newer, and Docker (optional).

```bash
# API on http://localhost:9000
cd backend && cp .env.example .env && npm install && npm run dev

# Site on http://localhost:3000 (in a second terminal)
cd frontend && cp .env.example .env.local && npm install && npm run dev
```

The site still works without the API. The events section falls back to placeholder events and says so on the page.

To run the production build in Docker:

```bash
docker compose up -d --build     # site :3000, API :9000
docker compose down
```

## Documentation

| Doc | Read it when you want to… |
|---|---|
| [Architecture](docs/architecture.md) | See how the frontend, API and Discord bot fit together |
| [Development](docs/development.md) | Set up, run scripts, edit copy, add a page or a terminal command |
| [Frontend](docs/frontend.md) | Understand the design system, components and the header terminal |
| [Content](docs/content.md) | Add or edit a project: folders, settings, images, drafts |
| [Backend](docs/backend.md) | Find the API reference and how event data is stored |
| [Deployment](docs/deployment.md) | Run with Docker Compose, set environment variables, run the Discord bot |
| [Maintenance](docs/maintenance.md) | Update dependencies, see pinned versions, fix common problems |

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 16 (App Router, standalone output), React 19, TypeScript 5, Tailwind CSS 4 |
| Backend | Express 5, TypeScript 7, zod, sharp (banners), vitest; run with `tsx` in development |
| Fonts | Archivo and Martian Mono, self-hosted from `@fontsource-variable` |
| Deploy | Docker and Docker Compose. The Discord bot is an optional service in the same Compose project |

## Repository layout

```
frontend/        Next.js site        → docs/frontend.md
backend/         Express API         → docs/backend.md
docs/            maintainer documentation
docker-compose.yml
.env.example     settings for docker compose (Discord bot, sync secret)
```

## Roadmap

- [x] About: mission, members photo, club profile, FAQs
- [ ] About: committee (fill in `team` in `site.ts`), constitution
- [ ] Events: past-events gallery, calendar view
- [x] `POST /api/events/sync` and event banner storage ([Backend](docs/backend.md#post-apieventssync))
- [x] Show event banners on the site
- [x] Projects: content in `frontend/content/projects/`, grid and project pages with image carousel ([Content](docs/content.md))
- [x] Projects: collaborators (UC ROBO) on cards, pages and About; live GitHub stats; search and filters; terminal `ls`/`cd`/`cat projects/…`; code highlighting
- [x] Events: past-events archive (`/api/events/past`), projects link to real events, featured project on the home page
- [x] Events page: past events from the archive, grouped by year, with links to projects built there
- [ ] Contact form (backend endpoint)
- [ ] CI: lint, type-check and build on pull requests (GitHub Actions)

## License

See [LICENSE](LICENSE).
