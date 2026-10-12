# UC DEVS Website

Proof-of-concept landing page for UC DEVS, the developer society at the University of Canberra.
The structure and UX follow the [CSESoc website](https://github.com/csesoc/csesoc-website) (code-tag headings, a navbar terminal you can `cd` around, comment-style nav), on a current stack.

## Stack

| Layer    | Tech                                                        |
| -------- | ----------------------------------------------------------- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend  | Express 5, TypeScript, run with `tsx` in dev                |
| Fonts    | Space Grotesk + JetBrains Mono, self-hosted via `@fontsource-variable` |
| Deploy   | Docker + docker compose                                     |

## Run locally (dev)

```bash
# terminal 1: API on http://localhost:9000
cd backend
cp .env.example .env
npm install
npm run dev

# terminal 2: site on http://localhost:3000
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The site still works without the backend: the events section falls back to placeholder data and says so.

## Run with Docker (production mode)

```bash
docker compose build
docker compose up        # -d to run in the background
docker compose down
```

## Project layout

```
frontend/
  src/app/              routes: / , /about, /events, /projects, /join, 404
  src/components/
    Navbar.tsx          logo, prompt (user@host:~/path$) and nav links
    Terminal.tsx        inline shell: cd <page>, ls, help, clear, history (↑/↓)
    Background.tsx      animated canvas dot grid (stands in for CSESoc's Spline scene)
    Hero.tsx            landing section with <h1>/<p> code-tag styling
    AboutBrief.tsx      "what we do" pillars
    EventsBrief.tsx     events fetched from the API, with loading + fallback states
    JoinCta.tsx, Footer.tsx, CodeTag.tsx, SectionHeading.tsx, PagePlaceholder.tsx
  src/lib/site.ts       ALL site copy, nav items, socials and fallback events
  src/lib/api.ts        backend client
  src/app/globals.css   design tokens (colours, fonts, animations) in Tailwind's @theme
backend/
  src/index.ts          Express app, CORS, /api/health
  src/routes/events.ts  GET /api/events (reads src/data/events.json for now)
```

## Customising

- **Copy, links, nav:** edit `frontend/src/lib/site.ts`. Items marked `TODO` are placeholders.
- **Theme:** change the `--color-*` tokens at the top of `globals.css`.
- **Adding a page:** create `src/app/<name>/page.tsx` and add an entry to `navItems`; the terminal's `cd` picks it up automatically.
- **Events:** edit `backend/src/data/events.json`.

## Roadmap (parity with the CSESoc site)

- [ ] About: mission, exec team grid, constitution, FAQs
- [ ] Events: past-events gallery and carousel, calendar view
- [ ] Projects: cards pulled from the GitHub API
- [ ] Sponsors: carousel + modal per sponsor
- [ ] Contact form (backend endpoint)
- [ ] Replace events JSON with a real data source
- [ ] CI: lint, type-check and build on pull requests (GitHub Actions)
