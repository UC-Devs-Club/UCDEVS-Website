import { readFile } from 'node:fs/promises';
import type { StoredDiscordEvent } from './store.js';

/**
 * The event shape served by GET /api/events.
 * Also defined in frontend/src/lib/site.ts: keep the two in sync.
 */
export type ClubEvent = {
  id: string;
  title: string;
  /** YYYY-MM-DD in the club's time zone */
  date: string;
  /** Display text, e.g. "5:30 pm" */
  time?: string;
  /** UTC ISO 8601, Discord events only */
  startsAt?: string;
  endsAt?: string;
  location: string;
  description: string;
  link?: string;
  /** Banner path on this API, e.g. /media/events/123-ab12cd34ef56.webp */
  image?: string;
  source?: 'discord' | 'manual';
};

/** Per-event fixes, keyed by event id: change fields or hide the event. */
export type Overrides = Record<string, Partial<Omit<ClubEvent, 'id'>> & { hidden?: boolean }>;

export const MEDIA_ROUTE = '/media/events';

export function toClubEvent(event: StoredDiscordEvent, timeZone: string): ClubEvent {
  const start = new Date(event.startsAt);
  // en-CA formats dates as YYYY-MM-DD.
  const date = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(start);
  const time = new Intl.DateTimeFormat('en-AU', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true })
    .format(start)
    .toLowerCase();

  return {
    id: event.id,
    title: event.title,
    date,
    time,
    startsAt: event.startsAt,
    ...(event.endsAt ? { endsAt: event.endsAt } : {}),
    location: event.location,
    description: event.description,
    link: event.url,
    ...(event.banner ? { image: `${MEDIA_ROUTE}/${event.banner.file}` } : {}),
    source: 'discord',
  };
}

export function applyOverrides(events: ClubEvent[], overrides: Overrides): ClubEvent[] {
  return events.flatMap((event) => {
    const override = overrides[event.id];
    if (!override) return [event];
    const { hidden, ...fields } = override;
    return hidden ? [] : [{ ...event, ...fields, id: event.id }];
  });
}

/** Today's date (YYYY-MM-DD) in the club's time zone. */
export function clubToday(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Sort by start time where known, else by date. */
export function sortEvents(events: ClubEvent[]): ClubEvent[] {
  const key = (e: ClubEvent) => e.startsAt ?? `${e.date}T00:00:00`;
  return [...events].sort((a, b) => key(a).localeCompare(key(b)));
}

/** Read a JSON file, returning `fallback` if it doesn't exist. */
export async function readJson<T>(file: string | URL, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, 'utf8')) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return fallback;
    throw err;
  }
}
