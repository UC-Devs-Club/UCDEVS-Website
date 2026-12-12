import type { CSSProperties } from 'react';
import TermButton from './TermButton';
import { site } from '@/lib/site';

// Boot output printed after the power-on. Times are ms from page load.
const boot = [
  { text: 'devs-term v26.1 (University of Canberra)', at: 950 },
  { text: 'checking members ..................... ok', at: 1150 },
  { text: 'mounting /workshops /hack-nights /oss .. ok', at: 1350 },
  { text: 'login: guest', at: 1600 },
];

const at = (ms: number) => ({ '--at': `${ms}ms` }) as CSSProperties;

export default function Hero() {
  return (
    <section
      id="landing"
      className="mx-auto flex min-h-[calc(100svh-var(--bezel)-var(--chin)-5.5rem)] max-w-7xl flex-col justify-center px-6 py-16 md:px-12"
    >
      <div aria-hidden="true" className="text-sm leading-relaxed text-dim">
        {boot.map((line) => (
          <p key={line.text} className="boot-line" style={at(line.at)}>
            {line.text}
          </p>
        ))}
      </div>

      <h1
        className="phosphor-hot boot-line mt-10 font-display text-6xl leading-[0.9] sm:text-7xl md:text-8xl xl:text-9xl"
        style={at(1900)}
      >
        Hello,
        <br />
        Canberra.
        <span aria-hidden="true" className="ml-3 inline-block h-[0.8em] w-[0.5em] translate-y-[0.05em] animate-blink bg-hot" />
      </h1>

      <p className="boot-line mt-10 max-w-2xl text-lg leading-relaxed md:text-xl" style={at(2100)}>
        We are {site.name}, the developer society for{' '}
        <a href="https://www.canberra.edu.au/" target="_blank" rel="noreferrer" className="term-link">
          University of Canberra
        </a>{' '}
        students who like to build things.
      </p>

      <div className="boot-line mt-10 flex flex-wrap items-center gap-x-6 gap-y-3" style={at(2250)}>
        <TermButton href="/join">Join {site.name}</TermButton>
        <TermButton href="#events" variant="secondary">
          Upcoming events
        </TermButton>
      </div>
    </section>
  );
}
