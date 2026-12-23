# Content: projects and partners

Each project is a folder in `frontend/content/projects/`. Adding or changing one is a normal pull request. The build checks every project, and a mistake fails the build with the file and field named, so it never reaches the live site.

```
frontend/content/projects/
  terrible-ideas-2026/      ← folder name = URL: /projects/terrible-ideas-2026
    index.md                ← settings (frontmatter) + full description (Markdown)
    team.webp               ← images, any size or shape
    robot.webp
```

## Add a project

(An empty folder is skipped with a note, so a project you've only just started won't break the build. A folder with files but no `index.md` still fails.)

1. Copy `frontend/content/_templates/project/` to `frontend/content/projects/<slug>/`. Use lowercase letters, numbers and dashes for the slug.
2. Put the images in the folder, fill in `index.md` and write the description.
3. Keep `draft: true` while you work. Drafts show on the dev server (with a red **Draft** tag) and are left out of production builds.
4. Run `npm run dev` in `frontend/` and open `/projects`. Changes in `content/` rebuild automatically.
5. Remove `draft: true` and open a pull request.

## Settings (frontmatter)

| Field | Required | Notes |
|---|---|---|
| `title` | yes | Up to 80 characters |
| `blurb` | yes | Shown on the card. **160 characters at most** |
| `kind` | yes | `club-project`, `hackathon`, `hack-night`, `workshop` or `member-project` |
| `status` | yes | `active`, `complete` or `archived` |
| `date` | yes | `"YYYY"`, `"YYYY-MM"` or `"YYYY-MM-DD"`, **in quotes**. Used for sorting |
| `images` | yes | At least one. Each image has `src` (a file in the folder) and `alt` (a description, required). Optional: `caption`, `focus`, `fit` |
| `cover` | no | Which image is on the card. Defaults to the first |
| `event` | no | Plain text, e.g. `Hack Night, October 2026`. Shown when there's no `eventId` or it can't be looked up |
| `eventId` | no | The ID of a club event on the backend (from `/api/events` or `/api/events/past`). The project page then shows that event's real title, date and Discord link |
| `collaborators` | no | Partner folder names, e.g. `[uc-robo]`. Each must exist in `content/partners/` or the build fails. Adds "with UC ROBO" to the card and page and makes the project findable with `?with=uc-robo` |
| `stack` | no | e.g. `[Python, Arduino]` |
| `repo` | no | `owner/name` on GitHub. Leave it out if there's no repo. Adds live stars, forks, language, last push and open issues to the project page (cached for hours; hidden if GitHub can't be reached) |
| `links` | no | Any of `demo`, `slides`, `video`, `devpost`, `writeup` (full URLs) |
| `people` | no | `name`, plus optional `github` (handle) and `role` |
| `featured` | no | `true` puts it in the **Featured** section at the top of `/projects`. **At most 3** across all projects (the build fails otherwise); the newest leads |
| `draft` | no | `true` keeps it off the live site |

Unknown fields are rejected, so typos get caught.

## Where a project appears on /projects

Featured and In progress are hidden when they have no projects; All projects is always shown.

| Section | Shows |
|---|---|
| Featured | Up to 3 projects with `featured: true`. The newest is shown large, the others beside it |
| In progress | `status: active` projects that aren't featured, as compact rows |
| All projects | Every project, newest first, with a search box (title, blurb, kind, event, stack, people, partners) and filters for kind, status, partner and stack. Filters are kept in the URL (`/projects?status=active&stack=Python`), so a filtered view can be shared |

On a project's own page, its settings appear as a fastfetch-style panel (`<slug>@ucdevs`) next to the description, in three blocks: kind, status, date, event and partners; then the people, one line each as `Name : Role (handle)`, written as in the file (the role and handle are each optional); then stack, repo, live GitHub stats and links. Projects with a `repo` also get a GitHub dashboard underneath.

The newest featured project also appears on the home page, under "Built by members". In the header terminal, `ls projects` lists projects, `cat projects/<name>` shows one, and `cd projects/<name>` opens it (Tab completes names).

## Partners

Clubs, companies and others we build with. Each is a folder in `frontend/content/partners/`; copy `content/_templates/partner/`.

```yaml
---
name: UC ROBO
kind: club                  # club | company | university | community
url: https://github.com/UC-ROBO
blurb: One sentence, 160 characters at most.
logo: logo.svg              # optional: svg (preferred), png or webp
logoBackground: light       # optional: dark (default) | light | transparent
---
```

- Partners appear on About under **Collaborators**, sorted by how many projects we've shared, each linking to `/projects?with=<slug>`. The section is hidden when there are none.
- **Without a logo**, the tile shows the partner's name as a wordmark. Ask the partner before adding their logo.
- SVG logos are served as they are, so only add ones from the partner or their official site. Other formats are converted to WebP.

## Images

- **Any size or shape.** The build converts each image to WebP at most 2400px wide, strips metadata (including camera GPS), and adds a content hash to the file name.
- **In All projects, the card's size follows the cover's shape.** The cover's width ÷ height decides it:

  | Shape | Ratio | Card on desktop |
  |---|---|---|
  | wide | 1.6 or more | 8 columns |
  | standard | between | 4 columns |
  | tall | 0.85 or less | 4 columns, 2 rows |

- **Cropping.** Cards crop the cover to fill. The build finds the most interesting region of the image and aims the crop at it. If it picks wrong, set `focus` to `top`, `bottom`, `left`, `right`, `center` or `"x% y%"`. Use `fit: contain` for logos and diagrams that must never be cropped.
- **On the project page,** every image is shown uncropped in a carousel, with a caption, a counter and thumbnails. It works with swipe, the arrow buttons or the arrow keys. With two or more images it plays as a slideshow, moving on every 6 seconds; it pauses on hover, on keyboard focus and with its Pause button, and starts paused for visitors who ask for reduced motion.
- **Images in the description:** `![alt text](screenshot.webp)` with a file from the folder. Alt text is required.

## Description (Markdown)

Everything after the frontmatter is the full description on the project page. It supports GitHub-flavoured Markdown: headings (`##`, `###`), lists, tables, code, links and images. Raw HTML is ignored. External links open in a new tab.

- **Code blocks** are highlighted at build time in the site's colours. Name the language after the backticks (` ```python `). Common languages are included (see `CODE_LANGUAGES` in the build script); others show as plain text.
- **Headings** get an anchor (`#`, shown on hover) so you can link to a section.

## How it works

`frontend/scripts/build-content.mts` runs before `dev` (in watch mode), `build` and `type-check`. It:

1. Checks each `index.md` against the schema in `frontend/src/lib/content/schema.ts`.
2. Processes the images into `frontend/public/generated/projects/<slug>/`.
3. Renders the Markdown.
4. Checks that every project's collaborators exist, and that no more than 3 projects are featured.
5. Writes `projects.json`, `partners.json` and `project-index.json` (slug, title and blurb only, for the header terminal) to `frontend/src/generated/`.

The app imports that JSON, so pages never read `content/` at runtime. Both generated folders are git-ignored and rebuilt every time. Run it by hand with `npm run content` (add `-- --drafts` to include drafts).
