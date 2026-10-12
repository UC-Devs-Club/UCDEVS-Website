import Link from 'next/link';
import SectionHeading from './SectionHeading';
import { pillars, site } from '@/lib/site';

export default function AboutBrief() {
  return (
    <section aria-labelledby="about-heading" className="mx-auto max-w-7xl px-5 py-24 md:px-10 xl:px-16">
      <SectionHeading index="01" title="what we do" id="about-heading" />
      <p className="mb-12 max-w-3xl text-lg text-paper/80">{site.description}</p>

      <ol className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
        {pillars.map((p, i) => (
          <li key={p.title} className="group bg-ink p-8 transition-colors hover:bg-ink-raised">
            <p className="font-mono text-xs text-muted">
              0{i + 1} · <span className="text-signal">{p.tag}()</span>
            </p>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight group-hover:text-accent">{p.title}</h3>
            <p className="mt-3 text-paper/75">{p.body}</p>
          </li>
        ))}
      </ol>

      <Link href="/about" className="link-underline mt-8 inline-block font-mono text-sm text-signal">
        cd about →
      </Link>
    </section>
  );
}
