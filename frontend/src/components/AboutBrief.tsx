import Link from 'next/link';
import SectionHeading from './SectionHeading';
import Pillars from './Pillars';
import { site } from '@/lib/site';

export default function AboutBrief() {
  return (
    <section aria-labelledby="about-heading" className="mx-auto max-w-7xl px-5 py-20 md:px-10">
      <SectionHeading path="about" title="What we do" id="about-heading" />

      <div className="grid md:grid-cols-12">
        <p className="max-w-2xl text-2xl leading-snug md:col-span-8 md:col-start-4 md:text-3xl">
          {site.description}
        </p>
      </div>

      <Pillars className="mt-16" />

      <div className="mt-10 grid md:grid-cols-12">
        <Link
          href="/about"
          className="w-fit text-sm font-semibold underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void md:col-span-6 md:col-start-4"
        >
          More about us
        </Link>
      </div>
    </section>
  );
}
