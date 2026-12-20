import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ContractEventV1 } from '../contract/events.v1.js';

/** A Discord event as stored: the contract event plus the banner we saved for it, if any. */
export type StoredDiscordEvent = ContractEventV1 & {
  /** Set once the banner has been downloaded. `sourceUrl` is the imageUrl it was made from. */
  banner?: { file: string; sourceUrl: string };
};

export type StoreData = {
  version: 1;
  discord: {
    guildId: string | null;
    /** `sentAt` of the last applied sync. */
    syncedAt: string | null;
    events: StoredDiscordEvent[];
    /**
     * Events that left the bot's list after they had started (Discord drops finished events),
     * newest first. Kept with their banners so the site can show and link past events.
     * Added after the first release, so older files don't have it.
     */
    archive?: StoredDiscordEvent[];
  };
};

/** Past events kept, newest first. Older ones (and their banners) are dropped. */
export const ARCHIVE_LIMIT = 500;

const EMPTY: StoreData = { version: 1, discord: { guildId: null, syncedAt: null, events: [], archive: [] } };

/**
 * Events synced from Discord, kept in memory and persisted to one JSON file.
 * Writes are atomic (temp file + rename) and run one at a time.
 */
export class EventStore {
  private data: StoreData = structuredClone(EMPTY);
  private writes: Promise<void> = Promise.resolve();

  constructor(private readonly file: string) {}

  /** Load from disk. A missing file means an empty store. */
  async load(): Promise<void> {
    try {
      this.data = JSON.parse(await readFile(this.file, 'utf8')) as StoreData;
      this.data.discord.archive ??= [];
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
      this.data = structuredClone(EMPTY);
    }
  }

  get discord(): Readonly<StoreData['discord']> {
    return this.data.discord;
  }

  /** Past Discord events, newest first. */
  get archive(): readonly StoredDiscordEvent[] {
    return this.data.discord.archive ?? [];
  }

  /** Files referenced by stored events, current and past. */
  bannerFiles(): Set<string> {
    return new Set([...this.data.discord.events, ...this.archive].flatMap((e) => (e.banner ? [e.banner.file] : [])));
  }

  /**
   * Replace the Discord events with a full list from the bot.
   * Events whose image hasn't changed keep their saved banner.
   * An event that drops off the list after it started is archived (it finished); one that drops
   * off before it started was cancelled or deleted, and is forgotten.
   * Returns false (and changes nothing) if the list is older than the one already applied.
   */
  async replaceDiscordEvents(guildId: string, sentAt: string, events: ContractEventV1[]): Promise<boolean> {
    const current = this.data.discord;
    if (current.syncedAt && Date.parse(sentAt) < Date.parse(current.syncedAt)) return false;

    const previous = new Map(current.events.map((e) => [e.id, e]));
    const next: StoredDiscordEvent[] = events.map((event) => {
      const banner = previous.get(event.id)?.banner;
      return banner && banner.sourceUrl === event.imageUrl ? { ...event, banner } : { ...event };
    });

    const nextIds = new Set(next.map((e) => e.id));
    const finished = current.events.filter((e) => !nextIds.has(e.id) && Date.parse(e.startsAt) <= Date.parse(sentAt));
    // An archived event that comes back (rescheduled, reopened) is current again.
    const archive = [...finished, ...this.archive.filter((e) => !nextIds.has(e.id) && !finished.some((f) => f.id === e.id))]
      .sort((a, b) => b.startsAt.localeCompare(a.startsAt))
      .slice(0, ARCHIVE_LIMIT);

    this.data = { ...this.data, discord: { guildId, syncedAt: sentAt, events: next, archive } };
    await this.persist();
    return true;
  }

  /** Record a saved banner, if the event still exists and still uses that image. */
  async setBanner(eventId: string, sourceUrl: string, file: string): Promise<boolean> {
    const event = this.data.discord.events.find((e) => e.id === eventId);
    if (!event || event.imageUrl !== sourceUrl) return false;
    event.banner = { file, sourceUrl };
    await this.persist();
    return true;
  }

  private persist(): Promise<void> {
    const snapshot = JSON.stringify(this.data, null, 2);
    const write = this.writes.then(async () => {
      await mkdir(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.${process.pid}.tmp`;
      await writeFile(tmp, snapshot);
      await rename(tmp, this.file);
    });
    // One failed write mustn't block the ones after it.
    this.writes = write.catch(() => {});
    return write;
  }
}
