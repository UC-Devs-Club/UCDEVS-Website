import type { ClubEvent } from './site';

// Set NEXT_PUBLIC_BACKEND_URL in frontend/.env.local (see .env.example)
export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:9000';

export async function fetchEvents(signal?: AbortSignal): Promise<ClubEvent[]> {
  const res = await fetch(`${BACKEND_URL}/api/events`, { signal });
  if (!res.ok) throw new Error(`GET /api/events failed: ${res.status}`);
  const data: { events: ClubEvent[] } = await res.json();
  return data.events;
}
