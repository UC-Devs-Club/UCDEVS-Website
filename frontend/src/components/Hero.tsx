import Link from 'next/link';
import Background from './Background';
import CodeTag from './CodeTag';
import { site } from '@/lib/site';

export default function Hero() {
  return (
    <section
      id="landing"
      className="relative flex min-h-[calc(100svh-5.5rem)] flex-col justify-end overflow-hidden"
    >
      <Background />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 md:px-10 md:pb-24 xl:px-16">
        <CodeTag tag="h1" className="animate-rise">
          <h1 className="my-1 text-5xl font-bold leading-[0.95] tracking-tight md:text-7xl 2xl:text-8xl">
            Hello, <span className="text-accent">Canberra</span>.
          </h1>
        </CodeTag>

        <CodeTag tag="p" className="mt-10 max-w-2xl animate-rise [animation-delay:120ms]">
          <p className="my-1 text-xl font-medium leading-snug text-paper/90 md:text-2xl">
            We are <strong className="text-paper">{site.name}</strong>, the developer society for{' '}
            <a
              href="https://www.canberra.edu.au/"
              target="_blank"
              rel="noreferrer"
              className="link-underline text-signal"
            >
              University of Canberra
            </a>{' '}
            students who like to build things.
          </p>
        </CodeTag>

        <div className="mt-12 flex flex-wrap gap-4 font-mono text-sm animate-rise [animation-delay:240ms]">
          <Link
            href="/join"
            className="rounded-md bg-accent px-5 py-3 font-semibold text-ink transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            $ join --now
          </Link>
          <Link
            href="#events"
            className="rounded-md border border-line px-5 py-3 text-paper transition hover:border-signal hover:text-signal"
          >
            ./upcoming-events
          </Link>
        </div>
      </div>
    </section>
  );
}
