# Content: projects

Each project is a folder in `frontend/content/projects/`. Adding or changing one is a normal pull request. The build checks every project, and a mistake fails the build with the file and field named, so it never reaches the live site.

```
frontend/content/projects/
  terrible-ideas-2026/      ← folder name = URL: /projects/terrible-ideas-2026
    index.md                ← settings (frontmatter) + full description (Markdown)
    team.webp               ← images, any size or shape
    robot.webp
```

## Add a project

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
| `event` | no | Plain text, e.g. `Hack Night, October 2026` |
| `stack` | no | e.g. `[Python, Arduino]` |
| `repo` | no | `owner/name` on GitHub. Leave it out if there's no repo |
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
| All projects | Every project, newest first, with a search box (title, blurb, kind, event, stack, people) and filters for kind, status and stack. Filters are kept in the URL (`/projects?status=active&stack=Python`), so a filtered view can be shared |

On a project's own page, its settings appear as a fastfetch-style panel (`<slug>@ucdevs`) next to the description: kind, status, date and event under *project*; stack, repo and links under *build*; people under *crew*, with their GitHub handle or else their role.

## Images

- **Any size or shape.** The build converts each image to WebP at most 2400px wide, strips metadata (including camera GPS), and adds a content hash to the file name.
- **In All projects, the card's size follows the cover's shape.** The cover's width ÷ height decides it:

  | Shape | Ratio | Card on desktop |
  |---|---|---|
  | wide | 1.6 or more | 8 columns |
  | standard | between | 4 columns |
  | tall | 0.85 or less | 4 columns, 2 rows |

- **Cropping.** Cards crop the cover to fill. The build finds the most interesting region of the image and aims the crop at it. If it picks wrong, set `focus` to `top`, `bottom`, `left`, `right`, `center` or `"x% y%"`. Use `fit: contain` for logos and diagrams that must never be cropped.
- **On the project page,** every image is shown uncropped in a carousel, with a caption, a counter and thumbnails. It works with swipe, the arrow buttons or the arrow keys.
- **Images in the description:** `![alt text](screenshot.webp)` with a file from the folder. Alt text is required.

## Description (Markdown)

Everything after the frontmatter is the full description on the project page. It supports GitHub-flavoured Markdown: headings (`##`, `###`), lists, tables, code, links and images. Raw HTML is ignored. External links open in a new tab.

## How it works

`frontend/scripts/build-content.mts` runs before `dev` (in watch mode), `build` and `type-check`. It:

1. Checks each `index.md` against the schema in `frontend/src/lib/content/schema.ts`.
2. Processes the images into `frontend/public/generated/projects/<slug>/`.
3. Renders the Markdown.
4. Writes everything to `frontend/src/generated/projects.json`.

The app imports that JSON, so pages never read `content/` at runtime. Both generated folders are git-ignored and rebuilt every time. Run it by hand with `npm run content` (add `-- --drafts` to include drafts).
