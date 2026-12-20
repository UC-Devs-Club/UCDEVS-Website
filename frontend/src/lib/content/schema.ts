/**
 * Content schemas for projects and partners. Used by scripts/build-content.mts to check every
 * content/{projects,partners}/<slug>/index.md at build time, and by the app for the types of
 * the generated data. See docs/content.md.
 */
import { z } from 'zod';

import { PROJECT_KINDS, PROJECT_STATUSES } from './labels';

export { KIND_LABELS, PROJECT_KINDS, PROJECT_STATUSES, STATUS_LABELS } from './labels';

/** Crop focus: a keyword or an "x% y%" pair. */
const focus = z
  .string()
  .regex(/^(top|bottom|left|right|center|\d{1,3}% \d{1,3}%)$/, 'use top, bottom, left, right, center or "x% y%"');

const imageEntry = z.object({
  /** File name inside the project folder. */
  src: z.string().regex(/^[\w.-]+\.(png|jpe?g|webp|avif|gif)$/i, 'an image file in the project folder (png, jpg, webp, avif, gif)'),
  /** Describe the image for people who can't see it. Required. */
  alt: z.string().min(1),
  caption: z.string().optional(),
  /** Override the automatic crop focus. */
  focus: focus.optional(),
  /** contain: never crop this image (logos, diagrams). */
  fit: z.enum(['cover', 'contain']).default('cover'),
});

/** YAML turns 2026-10-10 into a Date and 2026 into a number; normalise to a string. */
const date = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === 'number' ? String(v) : v),
  z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'use YYYY, YYYY-MM or YYYY-MM-DD (in quotes)'),
);

const url = z.url({ protocol: /^https?$/ });

/** A folder name: lowercase letters, numbers and dashes. */
export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const projectFrontmatter = z
  .object({
    title: z.string().min(1).max(80),
    blurb: z.string().min(1).max(160, 'keep the blurb to 160 characters so cards stay even'),
    kind: z.enum(PROJECT_KINDS),
    status: z.enum(PROJECT_STATUSES),
    date,
    /** Plain text, e.g. "Hack Night, October 2026". Shown if the event below can't be looked up. */
    event: z.string().optional(),
    /** ID of a club event on the backend (Discord or manual); links the project to it. */
    eventId: z
      .string()
      .regex(/^[\w-]{1,64}$/, 'an event ID from /api/events (letters, numbers, dashes)')
      .optional(),
    /** Partner slugs from content/partners/, e.g. [uc-robo]. */
    collaborators: z.array(z.string().regex(SLUG, 'a partner folder name, e.g. uc-robo')).default([]),
    stack: z.array(z.string().min(1)).default([]),
    /** owner/name on GitHub. */
    repo: z
      .string()
      .regex(/^[\w.-]+\/[\w.-]+$/, 'use owner/name, e.g. UC-Devs-Club/campus-map')
      .optional(),
    links: z
      .object({ demo: url, slides: url, video: url, devpost: url, writeup: url })
      .partial()
      .strict()
      .default({}),
    people: z
      .array(z.object({ name: z.string().min(1), github: z.string().optional(), role: z.string().optional() }).strict())
      .default([]),
    /** At least one. The cover (first unless `cover` says otherwise) shows on the card. */
    images: z.array(imageEntry).min(1),
    cover: z.string().optional(),
    featured: z.boolean().default(false),
    /** Drafts show on the dev server only. */
    draft: z.boolean().default(false),
  })
  .strict();

export type ProjectFrontmatter = z.infer<typeof projectFrontmatter>;

/** Image shape group, from the width/height ratio. Drives the card size on /projects. */
export type ImageShape = 'wide' | 'standard' | 'tall';

/** A processed image, as written by the build script. */
export type ImageAsset = {
  /** Public path, e.g. /generated/projects/<slug>/team.1a2b3c4d.webp */
  src: string;
  width: number;
  height: number;
  shape: ImageShape;
  /** CSS object-position, from the automatic focal point or the `focus` override. */
  focus: string;
  /** Tiny blurred preview, shown while the image loads. */
  blur: string;
  alt: string;
  caption?: string;
  fit: 'cover' | 'contain';
};

export type ProjectLink = { label: string; href: string };

/** A project as the app sees it (src/generated/projects.json). */
export type Project = {
  slug: string;
  title: string;
  blurb: string;
  kind: ProjectFrontmatter['kind'];
  status: ProjectFrontmatter['status'];
  date: string;
  event?: string;
  eventId?: string;
  /** Partner slugs; resolve with getPartner(). */
  collaborators: string[];
  stack: string[];
  repo?: string;
  links: ProjectLink[];
  people: ProjectFrontmatter['people'];
  featured: boolean;
  draft: boolean;
  cover: ImageAsset;
  images: ImageAsset[];
  /** The Markdown body, rendered to HTML at build time. */
  html: string;
};

/** A project without its rendered description, for lists and the client-side filter. */
export type ProjectSummary = Omit<Project, 'html'> & {
  /** Collaborators resolved to names, for "with UC ROBO" and the with= filter. */
  partners: { slug: string; name: string; url: string }[];
};

export const PARTNER_KINDS = ['club', 'company', 'university', 'community'] as const;

export const partnerFrontmatter = z
  .object({
    name: z.string().min(1).max(60),
    kind: z.enum(PARTNER_KINDS),
    url,
    blurb: z.string().min(1).max(160),
    /** Logo file in the partner folder. SVG preferred; without one the tile shows the name as a wordmark. */
    logo: z
      .string()
      .regex(/^[\w.-]+\.(svg|png|webp)$/i, 'an svg, png or webp file in the partner folder')
      .optional(),
    /** Tile behind the logo, so it stays readable on the black site: light, dark or transparent. */
    logoBackground: z.enum(['light', 'dark', 'transparent']).default('dark'),
  })
  .strict();

/** A partner as the app sees it (src/generated/partners.json). */
export type Partner = {
  slug: string;
  name: string;
  kind: (typeof PARTNER_KINDS)[number];
  url: string;
  blurb: string;
  logo?: { src: string; width: number; height: number };
  logoBackground: 'light' | 'dark' | 'transparent';
  /** Rendered from the optional Markdown body. */
  html: string;
  /** Published projects that list this partner. */
  projectCount: number;
};

/** What the header terminal knows about each project (src/generated/project-index.json). */
export type ProjectIndexEntry = { slug: string; title: string; blurb: string };
