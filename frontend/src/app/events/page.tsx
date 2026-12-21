import type { Metadata } from 'next';
import { Suspense } from 'react';
import EventsBrief from '@/components/EventsBrief';
import PastEvents from '@/components/PastEvents';
import PageHeader from '@/components/PageHeader';

export const metadata: Metadata = { title: 'Events' };

export default function EventsPage() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-14 md:px-10 md:pt-20">
        <PageHeader title="Events" path="events" />
      </section>
      <EventsBrief limit={20} />
      {/* Cached server render; streams in if the cache is cold. Renders nothing without past events. */}
      <Suspense fallback={null}>
        <PastEvents />
      </Suspense>
    </>
  );
}
