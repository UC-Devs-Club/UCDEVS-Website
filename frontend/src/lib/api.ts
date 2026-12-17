import type { ClubEvent } from './site';

// Set NEXT_PUBLIC_BACKEND_URL in frontend/.env.local (see .env.example)
export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:9000';

/** Turn a path the API returns (e.g. an event banner, /media/events/x.webp) into a full URL. */
export function apiAssetUrl(path: string): string {
  return new URL(path, BACKEND_URL).toString();
}

export async function fetchEvents(signal?: AbortSignal): Promise<ClubEvent[]> {
  const res = await fetch(`${BACKEND_URL}/api/events`, { signal });
  if (!res.ok) throw new Error(`GET /api/events failed: ${res.status}`);
  const data: { events: ClubEvent[] } = await res.json();
  return data.events;
}
