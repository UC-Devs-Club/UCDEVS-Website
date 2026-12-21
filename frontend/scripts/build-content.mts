/**
 * Builds the site content:
 *   content/projects/<slug>/index.md → src/generated/projects.json (+ project-index.json for the terminal)
 *   content/partners/<slug>/index.md → src/generated/partners.json
 *   images and logos                 → public/generated/{projects,partners}/<slug>/
 *
 * - Checks every frontmatter against src/lib/content/schema.ts, and that every project's
 *   collaborators exist. Any problem fails the build with the file and field named.
 * - Converts each image to WebP (max 2400px wide, metadata stripped), and records its size,
 *   shape group, focal point and a tiny blurred preview.
 * - Renders the Markdown body to HTML (GitHub-flavoured, raw HTML off), points relative image
 *   links at the converted files, highlights code (Shiki, site colours) and adds heading anchors.
 *
 * The app imports the JSON, so pages never read the filesystem at runtime.
 *
 *   tsx scripts/build-content.mts            production: drafts left out
 *   tsx scripts/build-content.mts --drafts   include drafts (dev)
 *   tsx scripts/build-content.mts --watch    rebuild when content/ changes
 */
import { createHash } from 'node:crypto';
import { existsSync, watch } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import rehypeShikiFromHighlighter from '@shikijs/rehype/core';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import sharp from 'sharp';
import { unified } from 'unified';
import { createHighlighter, type ThemeRegistrationRaw } from 'shiki';
import {
  partnerFrontmatter,
  projectFrontmatter,
  SLUG,
  type ImageAsset,
  type ImageShape,
  type Partner,
  type Project,
  type ProjectIndexEntry,
  type ProjectLink,
} from '../src/lib/content/schema';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONTENT_ROOT = path.join(ROOT, 'content');
const PUBLIC_ROOT = path.join(ROOT, 'public', 'generated');
const OUT_DIR = path.join(ROOT, 'src', 'generated');

type Collection = 'projects' | 'partners';
const contentDir = (c: Collection, slug: string) => path.join(CONTENT_ROOT, c, slug);
const publicDir = (c: Collection, slug: string) => path.join(PUBLIC_ROOT, c, slug);
const publicPath = (c: Collection, slug: string, name: string) => `/generated/${c}/${slug}/${name}`;

const MAX_WIDTH = 2400;
/** The Featured section on /projects holds this many. */
const MAX_FEATURED = 3;
/** Width ÷ height at or above this is "wide"; at or below TALL is "tall". */
export const WIDE = 1.6;
export const TALL = 0.85;

const args = new Set(process.argv.slice(2));
const includeDrafts = args.has('--drafts');
const watchMode = args.has('--watch');

class ContentError extends Error {}

const FOCUS_KEYWORDS: Record<string, string> = {
  top: '50% 0%',
  bottom: '50% 100%',
  left: '0% 50%',
  right: '100% 50%',
  center: '50% 50%',
};

function shapeOf(width: number, height: number): ImageShape {
  const ratio = width / height;
  return ratio >= WIDE ? 'wide' : ratio <= TALL ? 'tall' : 'standard';
}

/** Convert one image and describe it. Output names carry a content hash, so caches never go stale. */
async function processImage(
  collection: Collection,
  slug: string,
  file: string,
  meta: { alt: string; caption?: string; focus?: string; fit?: 'cover' | 'contain' },
): Promise<ImageAsset> {
  const input = path.join(contentDir(collection, slug), file);
  if (!existsSync(input)) throw new ContentError(`image "${file}" not found in content/${collection}/${slug}/`);

  const source = await readFile(input);
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 8);
  const name = `${path.parse(file).name}.${hash}.webp`;

  const { data, info } = await sharp(source)
    .rotate() // apply EXIF orientation before it's stripped
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  await mkdir(publicDir(collection, slug), { recursive: true });
  await writeFile(path.join(publicDir(collection, slug), name), data);

  // Most interesting region, used to aim crops (sharp's attention strategy).
  let focus = meta.focus ? (FOCUS_KEYWORDS[meta.focus] ?? meta.focus) : '50% 50%';
  if (!meta.focus) {
    const probe = await sharp(data)
      .resize(200, 200, { fit: 'cover', position: sharp.strategy.attention })
      .toBuffer({ resolveWithObject: true });
    const { attentionX, attentionY } = probe.info as typeof probe.info & { attentionX?: number; attentionY?: number };
    if (attentionX !== undefined && attentionY !== undefined) {
      focus = `${Math.round((attentionX / info.width) * 100)}% ${Math.round((attentionY / info.height) * 100)}%`;
    }
  }

  const blur = await sharp(data).resize(16).webp({ quality: 40 }).toBuffer();

  return {
    src: publicPath(collection, slug, name),
    width: info.width,
    height: info.height,
    shape: shapeOf(info.width, info.height),
    focus,
    blur: `data:image/webp;base64,${blur.toString('base64')}`,
    alt: meta.alt,
    ...(meta.caption ? { caption: meta.caption } : {}),
    fit: meta.fit ?? 'cover',
  };
}

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

/** Code colours built from the site palette (globals.css), so code blocks match the terminal. */
const SHIKI_THEME: ThemeRegistrationRaw = {
  name: 'ucdevs',
  type: 'dark',
  colors: { 'editor.background': '#050604', 'editor.foreground': '#e4e8de' },
  // Raw TextMate format: the token rules live in `settings`.
  settings: [
    { settings: { foreground: '#e4e8de' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#8a9184', fontStyle: 'italic' } },
    { scope: ['keyword', 'storage', 'keyword.operator.new', 'keyword.control'], settings: { foreground: '#c2fe0d' } },
    { scope: ['string', 'string.quoted', 'markup.inline.raw'], settings: { foreground: '#d9ff66' } },
    { scope: ['constant.numeric', 'constant.language', 'constant.character', 'support.constant'], settings: { foreground: '#ff4f12' } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call'], settings: { foreground: '#e4e8de', fontStyle: 'bold' } },
    { scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'], settings: { foreground: '#9fb86a' } },
    { scope: ['variable.parameter', 'variable.other.property', 'meta.object-literal.key'], settings: { foreground: '#c9cfc0' } },
    { scope: ['punctuation', 'meta.brace', 'keyword.operator'], settings: { foreground: '#8a9184' } },
    { scope: ['entity.name.tag', 'markup.heading'], settings: { foreground: '#c2fe0d' } },
    { scope: ['entity.other.attribute-name'], settings: { foreground: '#d9ff66' } },
  ],
};

/** Languages highlighted in code blocks. Others render as plain text in the same style. */
const CODE_LANGUAGES = [
  'bash', 'c', 'cpp', 'csharp', 'css', 'diff', 'go', 'html', 'java', 'javascript', 'json', 'jsx', 'kotlin', 'lua',
  'markdown', 'php', 'python', 'ruby', 'rust', 'shell', 'sql', 'swift', 'toml', 'tsx', 'typescript', 'yaml',
];
// One highlighter for the whole run: creating it per description cost seconds each time.
const highlighter = await createHighlighter({ themes: [SHIKI_THEME], langs: CODE_LANGUAGES });

/** Render Markdown to HTML. Relative images become processed WebP files; external links open in a new tab. */
async function renderMarkdown(collection: Collection, slug: string, body: string): Promise<string> {
  const pending: Promise<void>[] = [];

  const rewrite = () => (tree: HastNode) => {
    const walk = (node: HastNode) => {
      if (node.type === 'element' && node.tagName === 'img' && node.properties) {
        const src = String(node.properties.src ?? '');
        if (!/^(https?:)?\/\//.test(src)) {
          const alt = String(node.properties.alt ?? '');
          if (!alt) throw new ContentError(`image "${src}" in the description needs alt text: ![description](${src})`);
          pending.push(
            processImage(collection, slug, src, { alt }).then((img) => {
              Object.assign(node.properties!, { src: img.src, width: img.width, height: img.height, loading: 'lazy', decoding: 'async' });
            }),
          );
        }
      }
      if (node.type === 'element' && node.tagName === 'a' && node.properties) {
        const href = String(node.properties.href ?? '');
        if (/^https?:\/\//.test(href)) Object.assign(node.properties, { target: '_blank', rel: ['noreferrer'] });
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype) // raw HTML in Markdown is dropped
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: 'append',
      properties: { className: ['heading-anchor'], ariaLabel: 'Link to this section' },
      content: { type: 'text', value: '#' },
    })
    .use(rehypeShikiFromHighlighter, highlighter, { theme: 'ucdevs', defaultLanguage: 'text', fallbackLanguage: 'text' })
    .use(rewrite);

  const tree = await processor.run(processor.parse(body));
  await Promise.all(pending);
  return unified().use(rehypeStringify).stringify(tree as never);
}

const LINK_LABELS: Record<string, string> = { demo: 'Demo', slides: 'Slides', video: 'Video', devpost: 'Devpost', writeup: 'Write-up' };

/** Returns null for a draft when drafts are left out (its images aren't processed). */
/** Read and check a folder's index.md against a schema. */
async function readEntry<T>(collection: Collection, slug: string, schema: { safeParse(d: unknown): { success: true; data: T } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } } }) {
  if (!SLUG.test(slug)) {
    throw new ContentError('folder name must be lowercase letters, numbers and dashes (it becomes the URL)');
  }
  const file = path.join(contentDir(collection, slug), 'index.md');
  if (!existsSync(file)) throw new ContentError('missing index.md');

  const { data, content } = matter(await readFile(file, 'utf8'));
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.') || '(frontmatter)'}: ${i.message}`).join('\n');
    throw new ContentError(`frontmatter problems:\n${issues}`);
  }
  return { fm: parsed.data, content };
}

async function loadProject(slug: string): Promise<Project | null> {
  const { fm, content } = await readEntry('projects', slug, projectFrontmatter);
  if (fm.draft && !includeDrafts) return null;

  const coverFile = fm.cover ?? fm.images[0].src;
  if (!fm.images.some((i) => i.src === coverFile)) {
    throw new ContentError(`cover "${coverFile}" must also be listed in images`);
  }

  const images = await Promise.all(fm.images.map((i) => processImage('projects', slug, i.src, i)));
  const links: ProjectLink[] = Object.entries(fm.links).map(([key, href]) => ({ label: LINK_LABELS[key] ?? key, href: href! }));

  return {
    slug,
    title: fm.title,
    blurb: fm.blurb,
    kind: fm.kind,
    status: fm.status,
    date: fm.date,
    ...(fm.event ? { event: fm.event } : {}),
    ...(fm.eventId ? { eventId: fm.eventId } : {}),
    collaborators: fm.collaborators,
    stack: fm.stack,
    ...(fm.repo ? { repo: fm.repo } : {}),
    links,
    people: fm.people,
    featured: fm.featured,
    draft: fm.draft,
    cover: images[fm.images.findIndex((i) => i.src === coverFile)],
    images,
    html: await renderMarkdown('projects', slug, content),
  };
}

/** Partner logos: SVGs are copied as they are (they come from reviewed pull requests); rasters become WebP. */
async function processLogo(slug: string, file: string): Promise<NonNullable<Partner['logo']>> {
  const input = path.join(contentDir('partners', slug), file);
  if (!existsSync(input)) throw new ContentError(`logo "${file}" not found in content/partners/${slug}/`);
  const source = await readFile(input);
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 8);
  const isSvg = file.toLowerCase().endsWith('.svg');

  const out = isSvg ? source : await sharp(source).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 90 }).toBuffer();
  const meta = await sharp(out).metadata();
  if (!meta.width || !meta.height) throw new ContentError(`logo "${file}" has no readable size (SVGs need a viewBox or width/height)`);

  const name = `${path.parse(file).name}.${hash}.${isSvg ? 'svg' : 'webp'}`;
  await mkdir(publicDir('partners', slug), { recursive: true });
  await writeFile(path.join(publicDir('partners', slug), name), out);
  return { src: publicPath('partners', slug, name), width: meta.width, height: meta.height };
}

async function loadPartner(slug: string): Promise<Partner> {
  const { fm, content } = await readEntry('partners', slug, partnerFrontmatter);
  return {
    slug,
    name: fm.name,
    kind: fm.kind,
    url: fm.url,
    blurb: fm.blurb,
    ...(fm.logo ? { logo: await processLogo(slug, fm.logo) } : {}),
    logoBackground: fm.logoBackground,
    html: content.trim() ? await renderMarkdown('partners', slug, content) : '',
    projectCount: 0,
  };
}

async function folders(collection: Collection): Promise<string[]> {
  const dir = path.join(CONTENT_ROOT, collection);
  if (!existsSync(dir)) return [];
  const names = (await readdir(dir, { withFileTypes: true }))
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.'))
    .map((d) => d.name);
  // An empty folder is a project someone has only just started (git can't even commit it):
  // skip it with a note rather than failing the build. A folder with files but no index.md still fails.
  const out: string[] = [];
  for (const name of names) {
    if ((await readdir(path.join(dir, name))).length === 0) console.warn(`• Skipping empty folder content/${collection}/${name}/`);
    else out.push(name);
  }
  return out;
}

/** Write a generated JSON file, atomically and only if it changed (so the dev server doesn't reload for nothing). */
async function writeJson(name: string, value: unknown): Promise<void> {
  const file = path.join(OUT_DIR, name);
  const json = JSON.stringify(value, null, 2) + '\n';
  const current = existsSync(file) ? await readFile(file, 'utf8') : null;
  if (json === current) return;
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(`${file}.tmp`, json);
  await rename(`${file}.tmp`, file);
}

async function build(): Promise<boolean> {
  const started = Date.now();
  await rm(PUBLIC_ROOT, { recursive: true, force: true });

  const errors: string[] = [];
  async function each<T>(collection: Collection, load: (slug: string) => Promise<T | null>): Promise<T[]> {
    const out: T[] = [];
    for (const slug of await folders(collection)) {
      try {
        const item = await load(slug);
        if (item) out.push(item);
      } catch (err) {
        if (!(err instanceof ContentError)) throw err;
        errors.push(`content/${collection}/${slug}: ${err.message}`);
      }
    }
    return out;
  }

  const partners = await each('partners', loadPartner);
  const projects = await each('projects', loadProject);

  const partnerSlugs = new Set(partners.map((p) => p.slug));
  for (const project of projects) {
    const unknown = project.collaborators.filter((c) => !partnerSlugs.has(c));
    if (unknown.length) {
      errors.push(
        `content/projects/${project.slug}: collaborators ${unknown.map((c) => `"${c}"`).join(', ')} not found in content/partners/` +
          (partnerSlugs.size ? ` (known: ${[...partnerSlugs].join(', ')})` : ''),
      );
    }
  }

  const featured = projects.filter((p) => p.featured);
  if (featured.length > MAX_FEATURED) {
    errors.push(
      `at most ${MAX_FEATURED} projects can be featured; ${featured.length} are: ${featured.map((p) => p.slug).join(', ')}`,
    );
  }

  if (errors.length) {
    console.error(`\n✗ Content has ${errors.length} problem(s):\n\n${errors.join('\n\n')}\n`);
    return false;
  }

  // Newest first, then by title. (Featured projects get their own section on /projects.)
  projects.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  // Partners with the most shared projects first, then by name.
  for (const partner of partners) partner.projectCount = projects.filter((p) => p.collaborators.includes(partner.slug)).length;
  partners.sort((a, b) => b.projectCount - a.projectCount || a.name.localeCompare(b.name));

  const index: ProjectIndexEntry[] = projects.map(({ slug, title, blurb }) => ({ slug, title, blurb }));
  await Promise.all([writeJson('projects.json', projects), writeJson('partners.json', partners), writeJson('project-index.json', index)]);

  const drafts = projects.filter((p) => p.draft).length;
  console.log(
    `✓ Content: ${projects.length} project(s)${drafts ? ` (${drafts} draft)` : ''}, ${partners.length} partner(s), ` +
      `${projects.reduce((n, p) => n + p.images.length, 0)} image(s) in ${Date.now() - started} ms`,
  );
  return true;
}

const ok = await build();

if (watchMode) {
  console.log('Watching content/ for changes…');
  let timer: NodeJS.Timeout | undefined;
  let running = Promise.resolve();
  watch(path.join(ROOT, 'content'), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      running = running.then(() => build().then(() => undefined)).catch((err) => console.error(err));
    }, 300);
  });
} else if (!ok) {
  process.exit(1);
}
