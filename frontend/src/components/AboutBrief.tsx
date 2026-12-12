import Link from 'next/link';
import SectionHeading from './SectionHeading';
import { pillars, site } from '@/lib/site';

/** What the club does, laid out like a long-format directory listing. */
export default function AboutBrief() {
  return (
    <section aria-labelledby="about-heading" className="mx-auto max-w-7xl px-6 py-24 md:px-12">
      <SectionHeading command="cat about.txt" title="What we do" id="about-heading" />
      <p className="mb-14 max-w-3xl text-lg leading-relaxed">{site.description}</p>

      <ul className="border-t border-ghost">
        {pillars.map((p) => (
          <li
            key={p.title}
            className="grid gap-x-10 gap-y-2 border-b border-ghost py-7 md:grid-cols-[9rem_16rem_1fr] md:items-baseline"
          >
            <p aria-hidden="true" className="text-sm text-dim">
              {p.tag}/
            </p>
            <h3 className="phosphor-hot font-display text-2xl">{p.title}</h3>
            <p className="max-w-2xl leading-relaxed">{p.body}</p>
          </li>
        ))}
      </ul>

      <Link href="/about" className="term-link mt-10 inline-block text-sm">
        More about us
      </Link>
    </section>
  );
}
