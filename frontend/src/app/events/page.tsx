import type { Metadata } from 'next';
import CodeTag from '@/components/CodeTag';
import EventsBrief from '@/components/EventsBrief';

export const metadata: Metadata = { title: 'Events' };

export default function EventsPage() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-24 md:px-10 xl:px-16">
        <CodeTag tag="h1">
          <h1 className="my-1 text-5xl font-bold tracking-tight md:text-6xl">Events</h1>
        </CodeTag>
      </section>
      {/* TODO: past events gallery, calendar view, filters */}
      <EventsBrief limit={20} />
    </>
  );
}
