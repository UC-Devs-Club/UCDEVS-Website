import Image from 'next/image';
import Link from 'next/link';
import { apiAssetUrl } from '@/lib/api';
import { getProjects } from '@/lib/content/projects';
import { getPastEvents } from '@/lib/events-server';
import type { ClubEvent } from '@/lib/site';
import SectionHeading from './SectionHeading';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Events → Past events: the archive, newest first, grouped by year. Rendered on the server
 * from the cached backend list, so it's in the page's HTML. Each row links the projects whose
 * `eventId` points at it. Hidden when there's nothing to show or the backend is unreachable.
 */
export default async function PastEvents() {
  const events = await getPastEvents();
  if (!events?.length) return null;

  const builtAt = new Map<string, { slug: string; title: string }[]>();
  for (const p of getProjects()) {
    if (p.eventId) builtAt.set(p.eventId, [...(builtAt.get(p.eventId) ?? []), { slug: p.slug, title: p.title }]);
  }

  const years = new Map<string, ClubEvent[]>();
  for (const e of events) years.set(e.date.slice(0, 4), [...(years.get(e.date.slice(0, 4)) ?? []), e]);

  return (
    <section aria-labelledby="past-heading" className="mx-auto max-w-7xl px-5 pb-20 md:px-10">
      <SectionHeading path="events/past" title="Past events" id="past-heading" />

      {[...years].map(([year, list]) => (
        <div key={year} className="grid gap-y-4 md:grid-cols-12 md:gap-x-6 [&+&]:mt-12">
          <h3 className="micro text-graphite md:col-span-3 md:pt-4">
            {year}
            <span className="ml-3 text-chalk/50">
              {list.length} {list.length === 1 ? 'event' : 'events'}
            </span>
          </h3>
          <ul className="border-t border-chalk/25 md:col-span-9">
            {list.map((e) => {
              // The banner column only appears when some event that year has one.
              const thumbs = list.some((x) => x.image);
              const [, m, d] = e.date.split('-').map(Number);
              const projects = builtAt.get(e.id) ?? [];
              return (
                <li
                  key={e.id}
                  className={`grid grid-cols-[4.5rem_1fr] items-start gap-x-4 gap-y-2 border-b border-chalk/25 py-4 ${thumbs ? 'sm:grid-cols-[4.5rem_6rem_1fr]' : ''}`}
                >
                  <time dateTime={e.date} className="pt-0.5">
                    <span className="wide block text-xl font-bold tabular-nums">{String(d).padStart(2, '0')}</span>
                    <span className="micro block text-graphite">{MONTHS[m - 1]}</span>
                  </time>
                  {thumbs &&
                    (e.image ? (
                      <div className="relative hidden aspect-[4/3] w-24 overflow-hidden bg-night-raised sm:block">
                        {/* Already a resized WebP from the backend; skip Next's optimiser like the upcoming list does. */}
                        <Image src={apiAssetUrl(e.image)} alt="" fill unoptimized sizes="96px" className="object-cover grayscale-[40%]" />
                      </div>
                    ) : (
                      <div aria-hidden className="hidden aspect-[4/3] w-24 border border-dashed border-chalk/20 sm:block" />
                    ))}
                  <div className="min-w-0">
                    <p className="wide text-lg font-bold tracking-tight">
                      {e.link && e.link !== '#' ? (
                        <a href={e.link} target="_blank" rel="noreferrer" className="hover:bg-acid hover:text-void">
                          {e.title}
                        </a>
                      ) : (
                        e.title
                      )}
                    </p>
                    <p className="micro mt-1 text-graphite">{[e.time, e.location].filter(Boolean).join(' / ')}</p>
                    {projects.length > 0 && (
                      <p className="micro mt-2 text-chalk">
                        Built here:{' '}
                        {projects.map((p, i) => (
                          <span key={p.slug}>
                            {i > 0 && ', '}
                            <Link href={`/projects/${p.slug}`} className="underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void">
                              {p.title}
                            </Link>
                          </span>
                        ))}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
