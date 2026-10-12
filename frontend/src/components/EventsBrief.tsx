'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import SectionHeading from './SectionHeading';
import { fetchEvents } from '@/lib/api';
import { fallbackEvents, type ClubEvent } from '@/lib/site';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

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
    <section
      id="events"
      aria-labelledby="events-heading"
      className="mx-auto max-w-7xl scroll-mt-28 px-5 py-24 md:px-10 xl:px-16"
    >
      <SectionHeading index="02" title="upcoming events" id="events-heading" />

      {state.status === 'loading' ? (
        <ul className="grid gap-4" aria-busy="true">
          {Array.from({ length: limit }).map((_, i) => (
            <li key={i} className="h-28 animate-pulse rounded-lg border border-line bg-ink-raised" />
          ))}
        </ul>
      ) : state.events.length === 0 ? (
        <p className="font-mono text-muted">{'// nothing scheduled yet. check back soon.'}</p>
      ) : (
        <ul className="grid gap-4">
          {state.events.slice(0, limit).map((event) => {
            const { day, month } = splitDate(event.date);
            return (
              <li
                key={event.id}
                className="group grid grid-cols-[4.5rem_1fr] items-start gap-6 rounded-lg border border-line bg-ink p-6 transition-colors hover:border-accent/60 hover:bg-ink-raised md:grid-cols-[5.5rem_1fr_auto]"
              >
                <time dateTime={event.date} className="text-center font-mono leading-none">
                  <span className="block text-4xl font-bold text-accent md:text-5xl">{day}</span>
                  <span className="mt-1 block text-xs tracking-widest text-muted">{month}</span>
                </time>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{event.title}</h3>
                  <p className="mt-1 font-mono text-xs text-signal">
                    {[event.time, event.location].filter(Boolean).join(' · ')}
                  </p>
                  <p className="mt-3 text-paper/75">{event.description}</p>
                </div>
                {event.link && (
                  <a
                    href={event.link}
                    target="_blank"
                    rel="noreferrer"
                    className="col-span-2 font-mono text-sm text-paper underline-offset-4 hover:text-accent hover:underline md:col-span-1"
                  >
                    rsvp →
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {state.status === 'ready' && state.source === 'fallback' && (
        <p className="mt-4 font-mono text-xs text-muted">
          {'// showing placeholder events: backend not reachable'}
        </p>
      )}

      <Link href="/events" className="link-underline mt-8 inline-block font-mono text-sm text-signal">
        cd events →
      </Link>
    </section>
  );
}
