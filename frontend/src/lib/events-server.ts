import 'server-only';
import { cacheLife } from 'next/cache';
import { BACKEND_URL } from './api';
import type { ClubEvent } from './site';

/**
 * Server-side address of the backend. Inside Docker the site reaches it at http://backend:9000,
 * not the public NEXT_PUBLIC_BACKEND_URL the browser uses, so compose sets BACKEND_INTERNAL_URL.
 */
const INTERNAL_URL = process.env.BACKEND_INTERNAL_URL ?? BACKEND_URL;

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
