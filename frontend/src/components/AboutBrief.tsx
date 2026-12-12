import Link from 'next/link';
import SectionHeading from './SectionHeading';
import { Crosshair } from './Micro';
import { pillars, site } from '@/lib/site';

export default function AboutBrief() {
  return (
    <section aria-labelledby="about-heading" className="mx-auto max-w-7xl px-5 py-20 md:px-10">
      <SectionHeading path="about" title="What we do" id="about-heading" />

      <div className="grid md:grid-cols-12">
        <p className="max-w-2xl text-2xl leading-snug md:col-span-8 md:col-start-4 md:text-3xl">
          {site.description}
        </p>
      </div>

      <ul className="mt-16 grid border-t border-chalk/25 md:grid-cols-3">
        {pillars.map((p) => (
          <li
            key={p.title}
            className="relative border-b border-chalk/25 py-6 md:border-b-0 md:border-l md:px-6 md:py-8 md:first:border-l-0 md:first:pl-0"
          >
            <div className="micro flex items-center justify-between text-graphite">
              <span>module/{p.tag}</span>
              <Crosshair className="h-3 w-3 text-chalk" />
            </div>
            <h3 className="wide mt-10 text-2xl font-bold tracking-tight">{p.title}</h3>
            <p className="mt-3 max-w-sm leading-relaxed text-chalk/80">{p.body}</p>
          </li>
        ))}
      </ul>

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
