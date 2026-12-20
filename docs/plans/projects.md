# Plan: Projects and collaborators

Status: **all phases built** (see [docs/content.md](../content.md)). Differences from this plan: partner logos are optional (a wordmark tile stands in until a partner sends one), Featured is its own section with at most 3 projects rather than a bigger card in the grid, and projects link to events with `eventId` (looked up at render time, cached) on top of the plain `event` text. Still open: the questions in section 9, and showing the archive on the Events page. This covers the `/projects` page, a page for each project, GitHub stats, and a collaborators (partners) section.

## Decisions so far

| Question | Decision |
|---|---|
| Where projects come from | Markdown files in this repo, one folder per project. Maintainers are expected to know GitHub, so adding a project is a pull request |
| Projects without a GitHub repo | Fully supported. `repo` is optional. It only adds live GitHub stats |
| Card → full description | A card (image + blurb) on `/projects`, and the full description on its own page at `/projects/<slug>` |
| Image sizing | Automatic: a grid that follows each image's shape, and crops that keep the important part (see [Images](#images)) |
| Crediting people | Listed freely: publishing a project means the people on it have agreed |
| Partners (e.g. UC ROBO) | Their own content, linked from projects by slug, with a logo wall on About |
| Linking to events | Plain text for now (`"Hack Night, Oct 2026"`). The backend drops finished Discord events, so there's no event ID to link to yet |

---

## 1. Content

### Layout

```
frontend/content/
  projects/
    campus-map/
      index.md          frontmatter + full description (Markdown)
      cover.png         any size or shape; processed at build time
      shot-1.png        optional images used in the description
  partners/
    uc-robo/
      index.md          frontmatter + optional longer description
      logo.svg          SVG preferred; PNG with transparency accepted
```

The folder name is the slug, which is used in the URL and in the terminal (`cd projects/campus-map`).

### Project frontmatter

```yaml
---
title: Campus Map
blurb: An accessible, open-source map of UC Bruce with lift and ramp routing.   # max 160 characters
cover: cover.png
kind: club-project          # club-project | hack-night | workshop | member-project
status: active              # active | complete | archived
date: 2026-08               # YYYY or YYYY-MM; used for sorting
stack: [Next.js, MapLibre, Python]
repo: UC-Devs-Club/campus-map          # optional
links:                                  # optional; any of these
  demo: https://…
  slides: https://…
  video: https://…
  devpost: https://…
event: Hack Night, Oct 2026             # optional, plain text
collaborators: [uc-robo]                # optional, partner slugs
people:                                 # optional
  - name: Jane Citizen
    github: janecitizen                 # optional
    role: Lead                          # optional
featured: false                         # optional; pins to the top
focus: top                              # optional crop override: top | bottom | left | right | center | "30% 20%"
fit: cover                              # optional: cover (default) | contain (never crop)
---

Full description in Markdown: headings, lists, code, images (`![alt](shot-1.png)`), links.
```

### Partner frontmatter

```yaml
---
name: UC ROBO
kind: club                  # club | company | university | community
url: https://…
logo: logo.svg
blurb: The University of Canberra's robotics club.
logoBackground: light       # optional: light | dark | transparent; which tile the logo sits on
---

Optional longer description (shown on About, if present).
```

### Checking the content

- zod schemas for both, in `frontend/src/lib/content/schema.ts`.
- **The build fails** if:
  - a frontmatter field is missing or has the wrong type
  - a blurb is over 160 characters
  - an image file doesn't exist
  - a `collaborators` slug has no matching partner
  - two projects share a slug

  This way mistakes show up when the pull request is built, not on the live site.

---

## 2. Images

Covers come in any shape, so the site sizes them automatically. The work happens in a script that runs before every build.

### Preparing images (`frontend/scripts/build-content.ts`)

The script runs automatically before `dev` and `build` (as `predev` and `prebuild` npm scripts). It uses sharp, which Next.js already brings in. For each cover, partner logo and description image it:

1. **Reads the real dimensions** of the image.
2. **Sorts it into a shape group** by its width-to-height ratio:
   - `wide` (1.6 or more)
   - `tall` (0.85 or less)
   - `standard` (everything in between)
3. **Finds the focal point** with sharp's `attention` strategy, which finds the most interesting region. It's stored as an `object-position` percentage. A `focus` value in the frontmatter overrides it.
4. **Makes a tiny blurred version** to show while the image loads (`blurDataURL`).
5. **Copies the image to `public/generated/…`** and writes `src/generated/content-manifest.json` with the dimensions, shape group, focal point and blurred version for each image.

`public/generated/` and `src/generated/` are git-ignored, so the build always recreates them. `next/image` then resizes the images and serves modern formats from those local files, which works inside Docker too.

### Grid layout (`/projects`)

On desktop it's a 12-column grid, with each card's size set by its shape group:

| Shape group | Card size | Example |
|---|---|---|
| `standard` | 4 columns × 1 row | Typical screenshot |
| `wide` | 8 columns × 1 row | Panorama, banner, wide UI |
| `tall` | 4 columns × 2 rows | Phone screenshot, poster |
| `featured` (frontmatter) | 8 columns × 2 rows | Pinned project |

- `grid-auto-flow: dense` fills gaps, so mixed shapes still pack tightly.
- Rows have a fixed height, so the layout stays aligned to the grid. Only the shape group changes a card's size.
- The image fills its card, positioned using the stored focal point.
- `fit: contain` shows the whole image on a `night-raised` background with crop marks instead of cropping it. Use it for logos and diagrams.
- On mobile it's one column. Cards that are `wide` or `featured` keep their shape, and `tall` cards are capped in height, so the list stays easy to scroll.

On the **project page**, the cover is shown uncropped at its own shape.

---

## 3. Pages

### `/projects`

- **Page header:** the usual `PageHeader`, with the path `projects`.
- **Filter bar:**
  - Kind and status, plus a stack tag and `with=<partner>`.
  - Filters live in the URL query, e.g. `/projects?kind=hack-night&with=uc-robo`, so filtered views can be shared.
  - It's a small client component. The full list is prerendered, and filtering happens in the browser.
- **Card contents:**
  - The cover.
  - A small mono line with kind, year and status.
  - The title and the blurb.
  - "with UC ROBO" if there are collaborators.
  - A small "repo" mark if `repo` is set.
- **Sort order:** `featured` first, then by date, newest first.

### `/projects/[slug]`

- Built ahead of time for every project with `generateStaticParams`.
- **Layout:**
  - The title and blurb.
  - The cover, uncropped.
  - A details panel in the same style as About's "The club" list: kind, status, date, stack, event, collaborators (logos and names), people, links.
  - The full description rendered from Markdown.
- **GitHub stats:** shown only when `repo` is set (see section 5).
- **Navigation:** "Back to projects" and links to the previous and next project.
- **Page metadata:** the title, the blurb as the description, and the cover as the social-share image.

### About page: Collaborators section

- **Placement:** a new section, "Collaborators" (path `about/collaborators`), between "The club" and "Questions".
- **Logo tiles:**
  - Each logo sits on its own tile, shaded according to `logoBackground` so every logo stays readable on the black base.
  - Each tile shows the name and a link to the partner.
  - Each tile also says how many projects you've done with them, and links to `/projects?with=<slug>`.
- **Order:** partners sort by the number of shared projects, then by name.

### Home page (later, optional)

- A "Featured project" row between Events and Join.

---

## 4. Rendering the Markdown

- `remark`/`rehype` (`remark-gfm`, `rehype-slug`, `rehype-autolink-headings`) turn the Markdown into HTML when the site is built.
- Relative image paths in the Markdown are rewritten to the copied files in `public/generated/…`.
- Code blocks are highlighted at build time with `rehype-pretty-code` / Shiki, using a theme matched to the site's colours.
- The content comes from reviewed pull requests, so it's trusted. Raw HTML in the Markdown is still turned off.
- Markdown styling goes in one place (a `.prose-devs` set of rules in `globals.css`), built from the site's colour and type tokens.

---

## 5. GitHub stats

- **What's shown:** for projects with `repo`, the details panel shows stars, main language, last push and open issues.
- **How it's fetched:** a server-side `fetch` to `api.github.com/repos/<repo>`, cached with Next's `'use cache'` and refreshed every few hours (`cacheLife('hours')`).
- **Optional `GITHUB_TOKEN`:** raises GitHub's limit from 60 to 5,000 requests an hour. It's server-only and never `NEXT_PUBLIC_`.
- **If it fails:** a 404, rate limit or network error just hides the stats. The page never breaks.

---

## 6. The header terminal

- `ls projects` lists the project slugs.
- `cd projects/<slug>` opens a project, and Tab completes project names after `projects/` (the slug list comes from the manifest).
- An optional `cat projects/<slug>` prints the blurb in the output panel.

---

## 7. Files

New:

```
frontend/content/projects/<slug>/…            content
frontend/content/partners/<slug>/…            content
frontend/content/_templates/project/index.md  copy-paste template
frontend/content/_templates/partner/index.md
frontend/scripts/build-content.ts             image processing + manifest
frontend/src/lib/content/schema.ts            zod schemas
frontend/src/lib/content/projects.ts          load/sort/filter projects (build time)
frontend/src/lib/content/partners.ts
frontend/src/lib/content/markdown.ts          remark/rehype pipeline
frontend/src/lib/github.ts                    cached repo stats
frontend/src/app/projects/page.tsx            grid (replaces the placeholder)
frontend/src/app/projects/[slug]/page.tsx     detail
frontend/src/components/projects/ProjectCard.tsx
frontend/src/components/projects/ProjectGrid.tsx      (client: filters)
frontend/src/components/projects/ProjectDetails.tsx   details panel
frontend/src/components/PartnerWall.tsx               About section
docs/content.md                                       how to add a project or partner
```

Changed: `package.json` (scripts and the remark/rehype/Shiki dependencies), `.gitignore`, `about/page.tsx`, `lib/shell.ts`, `docs/frontend.md`, `docs/development.md`, and `.env.example` (`GITHUB_TOKEN`).

---

## 8. Phases

1. **Content and pages:**
   - The schemas, the image script and manifest, the grid with its shape-aware sizing, and the project pages with Markdown.
   - Two or three real projects, including at least one without a repo and one with UC ROBO.
   - The templates and `docs/content.md`.
2. **Collaborators:** partner content, "with …" on cards and pages, the About section, and the `with=` filter.
3. **GitHub stats:** the cached stats and the token setting.
4. **Polish:** filters for kind, status and stack, terminal completion, previous/next links, social-share images.
5. **Later:** a featured project on the home page, and a past-events archive in the backend so projects can link to real events.

## 9. Still to decide

- **Partner logos:** check each partner is happy for their logo to be shown. A quick message to UC ROBO and others is usually enough.
- **Partner pages:** do partners need their own page (`/partners/<slug>`), or is the About section plus the `with=` filter enough? The plan assumes the latter.
- **Shape thresholds:** the `wide` and `tall` cut-offs (1.6 and 0.85) can be tuned once real covers are in.
