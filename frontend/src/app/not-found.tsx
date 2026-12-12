import Link from 'next/link';
import PageHeader from '@/components/PageHeader';

export default function NotFound() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
      <PageHeader
        title="404"
        path="unknown"
        intro="No page lives at this address. The link may be old, or the page may have moved."
      />
      <div className="grid md:grid-cols-12">
        <Link
          href="/"
          className="w-fit text-sm font-semibold underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void md:col-span-6 md:col-start-4"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
