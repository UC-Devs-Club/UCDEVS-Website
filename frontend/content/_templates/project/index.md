---
# Copy this folder to content/projects/<your-slug>/ (lowercase, dashes; it becomes the URL)
# and put the images next to this file. Full reference: docs/content.md
title: Project name
blurb: One or two sentences for the card. 160 characters at most.
kind: club-project          # club-project | hackathon | hack-night | workshop | member-project
status: active              # active | complete | archived
date: "2026-10"             # "YYYY", "YYYY-MM" or "YYYY-MM-DD", in quotes
# event: Hack Night, October 2026
# eventId: hack-night-oct     # links to the event on the site, from /api/events
# collaborators: [uc-robo]   # partner folders in content/partners/
stack: [TypeScript, Next.js]
# repo: UC-Devs-Club/project-name
# links:
#   demo: https://…
#   slides: https://…
#   video: https://…
#   devpost: https://…
#   writeup: https://…
people:
  - name: Your Name
    # github: your-handle
    # role: Lead
images:                     # first one is the card cover unless `cover:` says otherwise
  - src: cover.webp
    alt: Describe what's in the image for someone who can't see it.
    # caption: Shown under the image in the carousel.
    # focus: top            # crop focus: top | bottom | left | right | center | "30% 20%"
    # fit: contain          # never crop (logos, diagrams)
# cover: cover.webp
# featured: true          # at most 3 projects; shown in the Featured section
draft: true                 # remove when it's ready to publish
---

## What it is

Explain the project in plain language.

## How it works

Markdown works here: **bold**, lists, `code`, links, and images from this folder:

![Describe the image](screenshot.webp)
