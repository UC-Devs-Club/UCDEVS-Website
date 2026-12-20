/**
 * Builds the projects content: content/projects/<slug>/index.md → src/generated/projects.json
 * and images → public/generated/projects/<slug>/.
 *
 * - Checks every project's frontmatter against src/lib/content/schema.ts. Any problem fails
 *   the build with the file and field named.
 * - Converts each image to WebP (max 2400px wide, metadata stripped), and records its size,
 *   shape group, focal point and a tiny blurred preview.
 * - Renders the Markdown body to HTML (GitHub-flavoured, raw HTML off) and points relative
 *   image links at the converted files.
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
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import sharp from 'sharp';
import { unified } from 'unified';
import {
  projectFrontmatter,
  type ImageAsset,
  type ImageShape,
  type Project,
  type ProjectLink,
} from '../src/lib/content/schema';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content', 'projects');
const PUBLIC_DIR = path.join(ROOT, 'public', 'generated', 'projects');
const PUBLIC_PATH = '/generated/projects';
const OUT_FILE = path.join(ROOT, 'src', 'generated', 'projects.json');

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
  slug: string,
  file: string,
  meta: { alt: string; caption?: string; focus?: string; fit?: 'cover' | 'contain' },
): Promise<ImageAsset> {
  const input = path.join(CONTENT_DIR, slug, file);
  if (!existsSync(input)) throw new ContentError(`image "${file}" not found in content/projects/${slug}/`);

  const source = await readFile(input);
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 8);
  const name = `${path.parse(file).name}.${hash}.webp`;

  const { data, info } = await sharp(source)
    .rotate() // apply EXIF orientation before it's stripped
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  await mkdir(path.join(PUBLIC_DIR, slug), { recursive: true });
  await writeFile(path.join(PUBLIC_DIR, slug, name), data);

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
    src: `${PUBLIC_PATH}/${slug}/${name}`,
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

/** Render Markdown to HTML. Relative images become processed WebP files; external links open in a new tab. */
async function renderMarkdown(slug: string, body: string): Promise<string> {
  const pending: Promise<void>[] = [];

  const rewrite = () => (tree: HastNode) => {
    const walk = (node: HastNode) => {
      if (node.type === 'element' && node.tagName === 'img' && node.properties) {
        const src = String(node.properties.src ?? '');
        if (!/^(https?:)?\/\//.test(src)) {
          const alt = String(node.properties.alt ?? '');
          if (!alt) throw new ContentError(`image "${src}" in the description needs alt text: ![description](${src})`);
          pending.push(
            processImage(slug, src, { alt }).then((img) => {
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
    .use(rewrite);

  const tree = await processor.run(processor.parse(body));
  await Promise.all(pending);
  return unified().use(rehypeStringify).stringify(tree as never);
}

const LINK_LABELS: Record<string, string> = { demo: 'Demo', slides: 'Slides', video: 'Video', devpost: 'Devpost', writeup: 'Write-up' };

/** Returns null for a draft when drafts are left out (its images aren't processed). */
async function loadProject(slug: string): Promise<Project | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new ContentError('folder name must be lowercase letters, numbers and dashes (it becomes the URL)');
  }
  const file = path.join(CONTENT_DIR, slug, 'index.md');
  if (!existsSync(file)) throw new ContentError('missing index.md');

  const { data, content } = matter(await readFile(file, 'utf8'));
  const parsed = projectFrontmatter.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.') || '(frontmatter)'}: ${i.message}`).join('\n');
    throw new ContentError(`frontmatter problems:\n${issues}`);
  }
  const fm = parsed.data;
  if (fm.draft && !includeDrafts) return null;

  const coverFile = fm.cover ?? fm.images[0].src;
  if (!fm.images.some((i) => i.src === coverFile)) {
    throw new ContentError(`cover "${coverFile}" must also be listed in images`);
  }

  const images = await Promise.all(fm.images.map((i) => processImage(slug, i.src, i)));
  const links: ProjectLink[] = Object.entries(fm.links).map(([key, href]) => ({ label: LINK_LABELS[key] ?? key, href: href! }));

  return {
    slug,
    title: fm.title,
    blurb: fm.blurb,
    kind: fm.kind,
    status: fm.status,
    date: fm.date,
    ...(fm.event ? { event: fm.event } : {}),
    stack: fm.stack,
    ...(fm.repo ? { repo: fm.repo } : {}),
    links,
    people: fm.people,
    featured: fm.featured,
    draft: fm.draft,
    cover: images[fm.images.findIndex((i) => i.src === coverFile)],
    images,
    html: await renderMarkdown(slug, content),
  };
}

async function build(): Promise<boolean> {
  const started = Date.now();
  const folders = existsSync(CONTENT_DIR)
    ? (await readdir(CONTENT_DIR, { withFileTypes: true }))
        .filter((d) => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.'))
        .map((d) => d.name)
    : [];

  await rm(PUBLIC_DIR, { recursive: true, force: true });

  const errors: string[] = [];
  const projects: Project[] = [];
  for (const slug of folders) {
    try {
      const project = await loadProject(slug);
      if (project) projects.push(project);
    } catch (err) {
      if (!(err instanceof ContentError)) throw err;
      errors.push(`content/projects/${slug}: ${err.message}`);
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

  const json = JSON.stringify(projects, null, 2) + '\n';
  const current = existsSync(OUT_FILE) ? await readFile(OUT_FILE, 'utf8') : null;
  if (json !== current) {
    await mkdir(path.dirname(OUT_FILE), { recursive: true });
    await writeFile(`${OUT_FILE}.tmp`, json);
    await rename(`${OUT_FILE}.tmp`, OUT_FILE);
  }

  const drafts = projects.filter((p) => p.draft).length;
  console.log(
    `✓ Content: ${projects.length} project(s)${drafts ? ` (${drafts} draft)` : ''}, ` +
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
