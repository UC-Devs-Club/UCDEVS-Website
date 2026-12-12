import type { Metadata } from 'next';
import EventsBrief from '@/components/EventsBrief';
import PageHeader from '@/components/PageHeader';

export const metadata: Metadata = { title: 'Events' };

export default function EventsPage() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-14 md:px-10 md:pt-20">
        <PageHeader title="Events" path="events" />
      </section>
      {/* TODO: past events gallery, calendar view, filters */}
      <EventsBrief limit={20} />
    </>
  );
}
