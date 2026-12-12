import Console from './Console';
import TermButton from './TermButton';
import { Barcode, Crosshair } from './Micro';
import { site } from '@/lib/site';

// Boot readout carried over from the terminal concept.
const boot: { text: string; status?: string }[] = [
  { text: 'devs-term v26.1 (University of Canberra)' },
  { text: 'checking members', status: 'ok' },
  { text: 'mounting /workshops /hack-nights /oss', status: 'ok' },
  { text: 'login: guest' },
];

export default function Hero() {
  return (
    <section id="landing" className="mx-auto max-w-7xl px-5 pt-14 pb-20 md:px-10 md:pt-20">
      <div className="grid gap-y-8 md:grid-cols-12">
        {/* Spec column: what this is, where it is */}
        <div className="micro flex flex-col gap-4 text-graphite md:col-span-3 md:pr-6">
          <Crosshair className="text-chalk" />
          <div aria-hidden="true" className="space-y-1">
            {boot.map((line) =>
              line.status ? (
                // Dot leaders stretch to the column, so "ok" stays right-aligned at any width.
                <p key={line.text} className="flex items-end gap-1">
                  <span>{line.text}</span>
                  <span className="min-w-4 flex-1 overflow-hidden whitespace-nowrap opacity-50">
                    {'.'.repeat(80)}
                  </span>
                  <span className="text-chalk">{line.status}</span>
                </p>
              ) : (
                <p key={line.text} className="text-chalk">
                  {line.text}
                </p>
              ),
            )}
          </div>
          <Barcode value="ucdevs" className="text-chalk" />
        </div>

        <h1 className="display text-[clamp(3.5rem,11vw,10rem)] md:col-span-9">
          Hello,
          <br />
          Canberra.
        </h1>
      </div>

      <div className="mt-14 grid gap-y-10 border-t border-chalk pt-8 md:mt-20 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-5 md:col-start-4">
          <p className="max-w-md text-xl leading-snug md:text-2xl">
            We are {site.name}, the developer society for{' '}
            <a
              href="https://www.canberra.edu.au/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void"
            >
              University of Canberra
            </a>{' '}
            students who like to build things.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <TermButton href="/join">Join {site.name}</TermButton>
            <TermButton href="#events" variant="secondary" glyph="↓">
              Upcoming events
            </TermButton>
          </div>
        </div>

        <div className="md:col-span-4">
          <Console />
        </div>
      </div>
    </section>
  );
}
