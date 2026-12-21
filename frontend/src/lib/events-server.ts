import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { BACKEND_URL } from './api';
import type { ClubEvent } from './site';

/**
 * Server-side address of the backend. Inside Docker the site reaches it at http://backend:9000,
 * not the public NEXT_PUBLIC_BACKEND_URL the browser uses, so compose sets BACKEND_INTERNAL_URL.
 */
const INTERNAL_URL = process.env.BACKEND_INTERNAL_URL ?? BACKEND_URL;

// Event lists are cached under the 'events' tag, so `revalidateTag('events')` refreshes them all.

export type EventLookup = { event: ClubEvent; past: boolean };

/**
 * One event by id (a project's `eventId`), current or past. Cached for hours; null when the
 * backend doesn't know it or can't be reached, so the page falls back to the plain `event`
 * text. A miss is cached for minutes, so a newly synced event shows up soon.
 */
export async function getEvent(id: string): Promise<EventLookup | null> {
  'use cache';
  try {
    const res = await fetch(`${INTERNAL_URL}/api/events/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) {
      if (res.status !== 404) console.warn(`[events] ${id}: HTTP ${res.status}`);
      cacheLife('minutes');
      return null;
    }
    cacheLife('hours');
    return (await res.json()) as EventLookup;
  } catch (err) {
    console.warn(`[events] ${id}: ${(err as Error).message}`);
    cacheLife('minutes');
    return null;
  }
}

/**
 * Finished events, newest first (GET /api/events/past). Cached for hours: the list only
 * changes when an event ends. null when the backend can't be reached, cached for minutes.
 */
export async function getPastEvents(limit = 100): Promise<ClubEvent[] | null> {
  'use cache';
  cacheTag('events');
  try {
    const res = await fetch(`${INTERNAL_URL}/api/events/past?limit=${limit}`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) {
      console.warn(`[events] past: HTTP ${res.status}`);
      cacheLife('minutes');
      return null;
    }
    cacheLife('hours');
    return ((await res.json()) as { events: ClubEvent[] }).events;
  } catch (err) {
    console.warn(`[events] past: ${(err as Error).message}`);
    cacheLife('minutes');
    return null;
  }
}

/** Upcoming and current events (GET /api/events), for the club activity grid. Same caching as above. */
export async function getUpcomingEvents(): Promise<ClubEvent[] | null> {
  'use cache';
  cacheTag('events');
  try {
    const res = await fetch(`${INTERNAL_URL}/api/events`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) {
      cacheLife('minutes');
      return null;
    }
    cacheLife('hours');
    return ((await res.json()) as { events: ClubEvent[] }).events;
  } catch {
    cacheLife('minutes');
    return null;
  }
}

export type ClubActivity = {
  /** Today in Canberra (YYYY-MM-DD): where the activity grid ends. */
  asOf: string;
  /** Events per day, by Canberra date, current and past (future dates left out). */
  days: Record<string, number>;
  /** Every event the backend remembers, up to today. */
  total: number;
};

/** Club events per day for the About activity grid. Null when the backend can't be reached. */
export async function getClubActivity(): Promise<ClubActivity | null> {
  'use cache';
  cacheTag('events');
  const [past, current] = await Promise.all([getPastEvents(500), getUpcomingEvents()]);
  if (!past && !current) return null;
  const asOf = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Canberra' }).format(new Date());
  const seen = new Set<string>();
  const days: Record<string, number> = {};
  for (const e of [...(past ?? []), ...(current ?? [])]) {
    if (seen.has(e.id) || e.date > asOf) continue;
    seen.add(e.id);
    days[e.date] = (days[e.date] ?? 0) + 1;
  }
  return { asOf, days, total: seen.size };
}
