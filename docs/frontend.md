# Frontend

Next.js 16 App Router, React 19, Tailwind CSS 4. Config is in `frontend/next.config.ts`:

- `output: 'standalone'` — the build used by the Dockerfile.
- `cacheComponents` and `partialPrefetching` turned on.
- Tailwind runs through the Turbopack CSS loader.

## Layout

```
src/app/
  layout.tsx          fonts, page metadata, background grid guides, skip link, Navbar, Footer
  page.tsx            home: Hero → AboutBrief → EventsBrief → JoinCta
  about/ events/ projects/ join/   one folder per route
  not-found.tsx       404
  globals.css         design tokens and shared utilities
src/components/       see the table below
src/app/projects/      grid (page.tsx) and project pages ([slug]/page.tsx)
src/components/projects/  ProjectCard (shape-aware card), ProjectGallery (carousel)
src/lib/content/      schema.ts (zod, build-time), labels.ts (kinds/statuses, safe for client code), projects.ts and partners.ts (loaders)
src/lib/github.ts     cached repo stats (server-only)
src/lib/events-server.ts  cached event lookup by id, via BACKEND_INTERNAL_URL (server-only)
src/lib/
  site.ts             all copy, nav items, socials, pillars, fallback events, ClubEvent type
  api.ts              backend client (fetchEvents)
  shell.ts            header terminal logic: run() and complete()
```

## Brand assets

| File | Used for |
|---|---|
| `src/assets/ucdevs-logo.png` | The logo (865px square). Header (36px), footer (64px), About profile |
| `src/assets/members.webp` | About page group photo. Re-encoded, so it carries no metadata |
| `src/app/icon.png`, `apple-icon.png` | Favicon and home-screen icon (Next.js file conventions), made from the logo |
| `src/app/opengraph-image.png` | Social-share preview (1200×630): the logo on its indigo field |

The images in `src/assets/` are static imports, so `next/image` resizes them and serves modern formats. To swap the logo, replace the PNG and regenerate the three app icons at the same sizes. Social-share URLs use `NEXT_PUBLIC_SITE_URL` (`metadataBase` in `layout.tsx`); set it to the public address in production.

## Design system

The look is cybercore on a Neo-Swiss grid, with a dark theme:
- a 12-column grid with visible guides behind every page
- large extended display type
- small mono "micrographics" that encode real data, like the barcode generated from a page's path
- the header terminal, styled like a sci-fi console

### Colour tokens (`globals.css` → `@theme`)

Each token is available as a Tailwind colour, e.g. `bg-night`, `text-acid` or `border-rule`.

| Token | Hex | Use |
|---|---|---|
| `night` | `#0d0f0c` | Page background |
| `night-raised` | `#151813` | Recessed panels |
| `chalk` | `#e4e8de` | Main text, strong rules |
| `graphite` | `#8a9184` | Meta and micro text |
| `rule` | `#343a31` | Hairline borders |
| `acid` | `#c2fe0d` | The logo's lime. Fills and focus. **Always put `void` text on acid**, never chalk |
| `signal` | `#ff4f12` | Live status, warnings |
| `void` | `#050604` | Footer, terminal output, text on acid |
| `void-line` | `#2c3329` | Borders on void |
| `logo` | `#12082f` | The logo's indigo field, shown behind the logo image while it loads |
| `phos` / `phos-dim` | `#d9ff66` / `#7d8f52` | Console text and console meta text |

### Type

| Class / token | Font | Use |
|---|---|---|
| `font-sans` (default) | Archivo variable | Body text |
| `.display` | Archivo, width 125, weight 800, tight spacing | Headlines |
| `.wide` | Archivo, width 118 | Wordmark, sub-headings |
| `.micro` / `font-mono` | Martian Mono, width 75, 11px | Micrographics, labels, the terminal |

The fonts are loaded with `next/font/local` from `node_modules/@fontsource-variable/*`, in the "standard" files that include the width axis. If a font package update renames those files, the build fails with a missing-file error. The paths are in `layout.tsx`.

### Utilities

- **`.grid-guides`:** the 12-column background lines.
- **`.crop`:** corner crop marks. The colour comes from `--crop`, or the current text colour if that isn't set.
- **`.hazard`:** diagonal warning stripes.
- **`animate-blink`:** the cursor blink. All animation is turned off under `prefers-reduced-motion`.

## Components

| Component | Purpose |
|---|---|
| `Navbar` | Sticky header: wordmark, nav links, and the `Terminal` under the wordmark. Below `md` (768px) the links move into a Menu button that drops a full-height panel (large links with their `cd` command, then socials). It closes on navigation, Escape (focus returns to the button), the button, or widening past `md`, and locks page scroll while open |
| `Terminal` | Interactive prompt `devs@uc:~/path$` (see below) |
| `Hero` | Home intro: the "boot readout" panel, the headline, and the call-to-action buttons |
| `AboutBrief` | The three pillars from `site.ts` |
| `EventsBrief` | Events from the API with loading, empty and fallback states. `limit` prop (default 3) |
| `JoinCta` | Acid membership block |
| `Footer` | Links, socials, coordinates bar |
| `PageHeader` | Heading block for inner pages: `{ title, path, intro? }` |
| `SectionHeading` | Section heading: `{ path, title, id? }` |
| `PagePlaceholder` | "Under construction" page with a TODO list |
| `TermButton` | Link-button. `variant`: `primary` (acid), `secondary` (outline), `dark` (for use on acid). Also takes `glyph` and `external` |
| `Logo` | The club logo via `next/image`: `{ size, alt?, priority? }`. Decorative by default because it sits next to the name |
| `Pillars` | The three "what we do" modules from `site.ts`, shared by the home page and About |
| `ProjectCard` | Project card. Its grid span follows the cover's shape; the crop aims at the stored focal point |
| `FeaturedProjects`, `CurrentProjects` | The Featured (up to 3) and In progress sections on `/projects` |
| `ProjectBrowser` | Client search and filters over all projects. The query string is the source of truth (`useSyncExternalStore`), updated with `history.replaceState` |
| `PartnerWall` | About → Collaborators: a tile per partner (logo, or a wordmark until there is one), with a link to their shared projects |
| `FeaturedProjectBrief` | Home page: the newest featured project. Hidden when nothing is featured |
| `fetch/Fetch` | Shared riced-fastfetch panel: gradient ANSI Shadow logo, `◉` palette rows, optional motto, blocks of `icon key : value` rows. Key colours come from the `ansi-*` tokens in `globals.css`, used only here. Logo sits beside the info once the panel is 672px wide (container query), above it otherwise |
| `fetch/FetchIcon` | Line icons standing in for Nerd Font glyphs |
| `fetch/Dash` | Dashboard pieces shown under a `Fetch`: `ActivityGrid`, `LanguageBars`, `ItemList`, `DashSection` |
| `ClubFetch` | About → The club, as a `Fetch` with the club dashboard underneath |
| `ProjectFetch` | A project's details as a `Fetch`: what it is, the crew (pink, like fetch's user line), then stack, repo and live GitHub stats |
| `ProjectGallery` | Project page carousel: scroll-snap track (swipe), buttons, arrow keys, thumbnails, live counter. Images shown uncropped. With 2+ images it's a slideshow (`SLIDE_MS`, 6 s): a progress bar's `animationend` advances it, so pausing the bar (hover, keyboard focus, off screen, background tab, Pause button, reduced motion) pauses the show. Its `gallery-progress` keyframes sit outside `@theme` in `globals.css`, since Tailwind drops theme keyframes no `animate-*` utility uses |
| `Micro` | `Barcode` (drawn from its input string, so the same value always gives the same barcode), `Crosshair`, `Ticks` |

## Header terminal

The terminal is split into two parts:
- **`lib/shell.ts`** holds the logic, as pure functions with no React or DOM: `run(input)` returns output lines plus an optional page to navigate to or a clear-screen flag, and `complete(input, repeatedTab)` handles Tab completion.
- **`components/Terminal.tsx`** holds the UI: input, custom cursor, history, the output panel and keyboard handling.

Behaviour:
- **Placeholder:** the prompt is empty until focused, then shows a faded `type help`.
- **Commands:** `cd <page>`, `ls`, `help`, `whoami`, `join`, `clear`. `cd ~`, `cd ..` and `cd /` go home.
- **Tab completion (Bash-style):**
  - An empty line completes to `help`.
  - A single match completes fully: commands get a trailing space, and `cd` arguments get a trailing `/`.
  - Several matches complete as far as they share a common start. A second Tab lists them.
- **Keyboard exit:** a double Tab with nothing to complete moves focus on as normal, so keyboard users aren't trapped. Esc clears the output panel, or clears the line if the panel is already empty.
- **Tap or click outside:** hides the output panel without clearing it (phones have no Esc). Focusing the prompt again, or running a command, shows it again. The panel's hint reads "tap outside to hide" on touch screens and "esc to clear, click outside to hide" elsewhere.
- **History:** ↑ and ↓ step through previous commands.
- **Cursor:** the native caret is hidden and replaced by an acid underscore. The underscore is positioned in `ch` units, so the input must stay in a monospace font.
- **Navigation:** goes through `router.push`. The output panel hides when the page changes.

## Events data on the client

### Banners

When an event has an `image`, `EventsBrief` shows it as a banner at the top of the row:

- **Desktop:** the banner sits over the title column, and the date spans the banner and title rows.
- **Mobile:** the banner runs full width above the date and title.
- **Shape:** always 5:2, matching Discord's cover image shape, with `object-cover`. Images with a different shape are cropped from the centre.
- **URL:** `apiAssetUrl()` in `lib/api.ts` turns the API's path into a full URL on `NEXT_PUBLIC_BACKEND_URL`.
- **`next/image` with `unoptimized`:** the backend already serves resized WebP with long-lived caching. Next's optimizer would also need to fetch `NEXT_PUBLIC_BACKEND_URL` from the frontend server, but that's the browser's address and isn't reachable from inside Docker. So no `images.remotePatterns` config is needed.
- **`alt=""`:** the banner is treated as decorative, because the event title sits right next to it. Rows without an image keep the original layout.

`EventsBrief` fetches with an `AbortController` in an effect. If the request fails, it says events can't be loaded and links the Discord. Dates are `YYYY-MM-DD` strings and are split by hand rather than parsed as `Date`, so there's no timezone shift.

## Project descriptions

Rendered Markdown is styled by `.prose-devs` in `globals.css`, built from the same tokens: wide headings, lime list markers, void code blocks. Project pages read their slug inside `<Suspense>` so all project pages share one prefetched shell (Next's instant navigation); each page is still prerendered at build.

## Join page

`app/join/page.tsx`: the header with Become a member (`site.joinUrl`, the club's Rubric memberships tab) and Discord buttons, then **How to join** (`joinSteps` in `site.ts`, numbered because they're done in order), **Write code with us** (GitHub plus live open issues) and **Work with us** (sponsors and other clubs, by email). The page states no price or member perks; add them to the copy once Rubric lists a membership.

## Search engines

`src/app/robots.ts` and `src/app/sitemap.ts` are generated at build time from two build settings in `src/lib/site.ts`:

- `NEXT_PUBLIC_SITE_URL` (`siteUrl`): every sitemap address starts with it.
- `NEXT_PUBLIC_SITE_ENV` (`siteEnv`): `prod`, `staging` or `local`, the default. **Only `prod` is indexable.** Its `robots.txt` allows everything and points to `/sitemap.xml`. Every other build answers `Disallow: /` and adds `<meta name="robots" content="noindex, nofollow">` to every page, so a missing setting fails safe.

On the server `compose.server.yml` sets both from `SITE_URL` and `ENV_NAME`. `/api` stays crawlable on purpose: the events list loads from `/api/events` in the browser, and crawlers need it to see events.

The sitemap lists the fixed pages (`PAGES` in `sitemap.ts`) and every published project with its cover image. **Add a new top-level page to `PAGES`.** Project pages are picked up by themselves on the next build.

## Live data on project pages

Project pages and the Events page read these at render time, all with `'use cache'`:

- **GitHub stats** (`lib/github.ts`) for projects with a `repo`: cached for hours, or for minutes after a failure. Optional `GITHUB_TOKEN` raises the rate limit.
- **GitHub dashboards** under the fetch panels (`components/fetch/Dash.tsx`), in the gh-dash style: a year-long activity grid, `━━──` language bars, open pull requests and issues, and achievements. Grid maths (weeks, shades, streaks) is in `lib/activity.ts`.
  - **About** (`ClubFetch`): the grid counts club events per day (`getClubActivity`: `GET /api/events/past` plus `GET /api/events`, up to today). Languages, stars, open pull requests and issues come from the `UC-Devs-Club` organisation (`getOrgDashboard`; forks and archived repos left out). Issues lists "good first issue"s, or any open issues until some are labelled. Achievements mix events, content (shipped projects, hackathons, partners) and stars.
  - **Project pages** (`ProjectFetch`, projects with a `repo`): `getRepoDashboard` builds the commit grid from the commit list (up to 300 commits in the last year, shown as "300+"), not GitHub's stats endpoint, which often answers "still computing". Contributors who are in the project's `people` show in pink. Achievements are the latest release, busiest day and best daily streak.
  - Each part hides when its source fails. About costs about 7 GitHub calls and a project page about 6, every few hours.
- **Open issues on `/join`**: up to three from the same cached `getOrgDashboard` data (good first issues first), so the page adds no GitHub calls. Hidden when GitHub can't be reached or nothing is open.
- **Past events** (`lib/events-server.ts`, `components/PastEvents.tsx`) on `/events`, from `GET /api/events/past`, grouped by year, linking any project whose `eventId` matches. Hidden when there are none or the backend can't be reached.
- **The linked event** (`lib/events-server.ts`) for projects with an `eventId`, from `GET /api/events/:id`. It calls `BACKEND_INTERNAL_URL` (Docker: `http://backend:9000`), falling back to `NEXT_PUBLIC_BACKEND_URL`.

Each returns `null` instead of throwing, so a slow or missing source only hides a row or section. Each has a short timeout (5s for GitHub, 3s for the backend), so a build without network still finishes; failures are cached for minutes and the values fill in at runtime.

The header terminal's project commands use `src/generated/project-index.json` (slug, title and blurb) rather than the full project data, to keep the browser bundle small.
