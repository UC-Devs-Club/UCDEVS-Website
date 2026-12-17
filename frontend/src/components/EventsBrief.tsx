'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import SectionHeading from './SectionHeading';
import TermButton from './TermButton';
import { apiAssetUrl, fetchEvents } from '@/lib/api';
import { fallbackEvents, type ClubEvent } from '@/lib/site';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Parse YYYY-MM-DD without timezone shifting
function splitDate(iso: string) {
  const [, m, d] = iso.split('-').map(Number);
  return { day: String(d).padStart(2, '0'), month: MONTHS[(m ?? 1) - 1] ?? '' };
}

type State =
  | { status: 'loading' }
  | { status: 'ready'; events: ClubEvent[]; source: 'api' | 'fallback' };

export default function EventsBrief({ limit = 3 }: { limit?: number }) {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetchEvents(controller.signal)
      .then((events) => setState({ status: 'ready', events, source: 'api' }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.warn('Events API unavailable, using fallback data.', err);
        setState({ status: 'ready', events: fallbackEvents, source: 'fallback' });
      });
    return () => controller.abort();
  }, []);

  return (
    <section id="events" aria-labelledby="events-heading" className="mx-auto max-w-7xl px-5 py-20 md:px-10">
      <SectionHeading path="events" title="Upcoming events" id="events-heading" />

      {state.status === 'loading' ? (
        <p aria-busy="true" className="micro flex items-center gap-3 text-graphite">
          <span aria-hidden="true" className="block h-2 w-2 animate-blink bg-signal" />
          Loading events
        </p>
      ) : state.events.length === 0 ? (
        <p className="text-lg text-graphite">Nothing scheduled yet. Check back soon.</p>
      ) : (
        <ul className="border-t border-chalk/25">
          {state.events.slice(0, limit).map((event) => {
            const { day, month } = splitDate(event.date);
            const banner = event.image ? apiAssetUrl(event.image) : null;
            return (
              <li
                key={event.id}
                className="grid grid-cols-[5.5rem_1fr] gap-x-6 gap-y-4 border-b border-chalk/25 py-6 md:grid-cols-12 md:items-baseline"
              >
                {banner && (
                  // Full width above the row on mobile; on desktop it sits over the title column
                  // and the date spans both rows. The backend already serves resized WebP, so
                  // Next's optimizer is skipped (it would have to reach the browser-facing API URL).
                  <div className="crop relative col-span-2 aspect-[5/2] bg-night-raised text-chalk/50 md:col-span-6 md:col-start-4 md:row-start-1 md:self-start">
                    <Image
                      src={banner}
                      alt=""
                      fill
                      unoptimized
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <time
                  dateTime={event.date}
                  className={banner ? 'md:col-span-3 md:col-start-1 md:row-span-2 md:row-start-1 md:self-start' : 'md:col-span-3'}
                >
                  <span className="display block text-5xl tabular-nums md:text-6xl">{day}</span>
                  <span className="micro mt-2 block text-graphite">
                    {month} {event.date.slice(0, 4)}
                  </span>
                </time>
                <div className={banner ? 'md:col-span-6 md:col-start-4 md:row-start-2' : 'md:col-span-6'}>
                  <h3 className="wide text-2xl font-bold tracking-tight md:text-3xl">{event.title}</h3>
                  <p className="mt-3 max-w-xl leading-relaxed text-chalk/80">{event.description}</p>
                </div>
                <div
                  className={`col-start-2 flex flex-col items-start gap-3 md:col-span-3 md:items-end ${banner ? 'md:col-start-10 md:row-start-2' : ''}`}
                >
                  <p className="micro text-right text-graphite">
                    {[event.time, event.location].filter(Boolean).join(' / ')}
                  </p>
                  {event.link && (
                    <TermButton href={event.link} variant="secondary" external glyph="↗">
                      RSVP
                    </TermButton>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {state.status === 'ready' && state.source === 'fallback' && (
        <p className="micro mt-4 flex items-center gap-2 text-graphite">
          <span aria-hidden="true" className="block h-1.5 w-1.5 bg-signal" />
          Showing placeholder events: the events server isn&apos;t reachable right now.
        </p>
      )}

      {limit < 10 && (
        <Link
          href="/events"
          className="mt-10 inline-block text-sm font-semibold underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void"
        >
          All events
        </Link>
      )}
    </section>
  );
}
