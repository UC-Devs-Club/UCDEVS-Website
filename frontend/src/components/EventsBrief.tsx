'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import SectionHeading from './SectionHeading';
import TermButton from './TermButton';
import { fetchEvents } from '@/lib/api';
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
    <section id="events" aria-labelledby="events-heading" className="mx-auto max-w-7xl px-6 py-24 md:px-12">
      <SectionHeading command="ls -l events/" title="Upcoming events" id="events-heading" />

      {state.status === 'loading' ? (
        <p aria-busy="true" className="text-dim">
          <span aria-hidden="true" className="spinner mr-3 inline-block w-[1ch]" />
          Loading events
        </p>
      ) : state.events.length === 0 ? (
        <p className="text-dim">Nothing scheduled yet. Check back soon.</p>
      ) : (
        <ul className="border-t border-ghost">
          {state.events.slice(0, limit).map((event) => {
            const { day, month } = splitDate(event.date);
            return (
              <li
                key={event.id}
                className="grid grid-cols-[4.5rem_1fr] items-start gap-x-6 gap-y-4 border-b border-ghost py-8 md:grid-cols-[7rem_1fr_auto] md:gap-x-10"
              >
                <time dateTime={event.date} className="leading-none">
                  <span className="phosphor-hot block font-display text-5xl md:text-6xl">{day}</span>
                  <span className="mt-2 block text-sm text-dim">{month}</span>
                </time>
                <div className="max-w-2xl">
                  <h3 className="phosphor-hot font-display text-2xl md:text-3xl">{event.title}</h3>
                  <p className="mt-2 text-sm text-dim">
                    {[event.time, event.location].filter(Boolean).join(', ')}
                  </p>
                  <p className="mt-4 leading-relaxed">{event.description}</p>
                </div>
                {event.link && (
                  <div className="col-start-2 md:col-start-3">
                    <TermButton href={event.link} variant="secondary" external>
                      RSVP
                    </TermButton>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {state.status === 'ready' && state.source === 'fallback' && (
        <p className="mt-6 text-sm text-dim">
          These are placeholder events: the events server isn&apos;t reachable right now.
        </p>
      )}

      {limit < 10 && (
        <Link href="/events" className="term-link mt-10 inline-block text-sm">
          All events
        </Link>
      )}
    </section>
  );
}
