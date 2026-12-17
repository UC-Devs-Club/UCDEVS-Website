import { createHash } from 'node:crypto';
import { mkdir, readdir, rename, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import type { EventStore } from './store.js';

export const BANNER_WIDTH = 1600;
const DOWNLOAD_TIMEOUT_MS = 20_000;

type Log = Pick<Console, 'info' | 'warn' | 'error'>;

export type BannerOptions = {
  /** Directory banners are written to (served at /media/events). */
  dir: string;
  store: EventStore;
  /** Hostnames images may be downloaded from. */
  allowedHosts: string[];
  maxBytes: number;
  fetch?: typeof globalThis.fetch;
  log?: Log;
};

/**
 * Keeps one resized WebP banner per Discord event.
 *
 * - The file name includes a hash of the source URL. Discord puts the image hash in the
 *   URL, so a new cover image gets a new file and old caches never show a stale banner.
 * - Work runs in the background, one pass at a time. Calls to schedule() during a pass
 *   queue exactly one more pass.
 * - A failed download leaves the event without a banner; the next pass (the bot resyncs
 *   every 15 minutes) tries again.
 */
export class BannerService {
  private running: Promise<void> | null = null;
  private again = false;
  private readonly fetch: typeof globalThis.fetch;
  private readonly log: Log;

  constructor(private readonly opts: BannerOptions) {
    this.fetch = opts.fetch ?? globalThis.fetch;
    this.log = opts.log ?? console;
  }

  static fileName(eventId: string, sourceUrl: string): string {
    const safeId = eventId.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 64);
    const hash = createHash('sha256').update(sourceUrl).digest('hex').slice(0, 12);
    return `${safeId}-${hash}.webp`;
  }

  /** Start a pass, or queue one if a pass is already running. */
  schedule(): void {
    if (this.running) {
      this.again = true;
      return;
    }
    this.running = (async () => {
      do {
        this.again = false;
        try {
          await this.pass();
        } catch (err) {
          this.log.error('[banners] pass failed:', err);
        }
      } while (this.again);
    })().finally(() => {
      this.running = null;
    });
  }

  /** Resolves when no pass is running (for tests and shutdown). */
  async idle(): Promise<void> {
    while (this.running) await this.running;
  }

  private async pass(): Promise<void> {
    await mkdir(this.opts.dir, { recursive: true });

    for (const event of [...this.opts.store.discord.events]) {
      if (!event.imageUrl || event.banner?.sourceUrl === event.imageUrl) continue;

      const file = BannerService.fileName(event.id, event.imageUrl);
      const target = path.join(this.opts.dir, file);
      try {
        if (!(await exists(target))) {
          const webp = await this.render(await this.download(event.imageUrl));
          const tmp = `${target}.tmp`;
          await writeFile(tmp, webp);
          await rename(tmp, target);
        }
        await this.opts.store.setBanner(event.id, event.imageUrl, file);
        this.log.info(`[banners] saved ${file} for "${event.title}"`);
      } catch (err) {
        this.log.warn(`[banners] couldn't save banner for "${event.title}" (${event.id}):`, (err as Error).message);
      }
    }

    await this.removeUnused();
  }

  /** Delete banner files no stored event points to. */
  private async removeUnused(): Promise<void> {
    const keep = this.opts.store.bannerFiles();
    for (const name of await readdir(this.opts.dir)) {
      if (keep.has(name)) continue;
      await unlink(path.join(this.opts.dir, name)).catch(() => {});
      this.log.info(`[banners] removed ${name}`);
    }
  }

  /** Download an image, enforcing the host allowlist, content type and size limit. */
  async download(url: string): Promise<Buffer> {
    const parsed = new URL(url);
    const local = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (parsed.protocol !== 'https:' && !(local && parsed.protocol === 'http:')) {
      throw new Error(`refusing non-https image URL ${parsed.origin}`);
    }
    if (!this.opts.allowedHosts.includes(parsed.host) && !this.opts.allowedHosts.includes(parsed.hostname)) {
      throw new Error(`image host ${parsed.host} is not in BANNER_HOSTS`);
    }

    // No redirects: a redirect could point outside the allowlist.
    const res = await this.fetch(url, { redirect: 'error', signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
    if (!res.ok || !res.body) throw new Error(`image download failed: HTTP ${res.status}`);

    const type = res.headers.get('content-type') ?? '';
    if (!type.startsWith('image/')) throw new Error(`not an image (content-type "${type}")`);

    const declared = Number(res.headers.get('content-length') ?? 0);
    if (declared > this.opts.maxBytes) throw new Error(`image too large (${declared} bytes)`);

    // Count bytes as they arrive: content-length can be missing or wrong.
    const chunks: Uint8Array[] = [];
    let size = 0;
    for await (const chunk of res.body) {
      size += chunk.byteLength;
      if (size > this.opts.maxBytes) throw new Error(`image too large (over ${this.opts.maxBytes} bytes)`);
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }

  /** Resize to BANNER_WIDTH (never upscale) and encode as WebP. Strips metadata. */
  async render(input: Buffer): Promise<Buffer> {
    return sharp(input, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: BANNER_WIDTH, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  }
}

async function exists(file: string): Promise<boolean> {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}
