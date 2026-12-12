import TermButton from './TermButton';
import { site } from '@/lib/site';

export default function JoinCta() {
  return (
    <section aria-labelledby="join-heading" className="mx-auto max-w-7xl px-6 py-24 md:px-12">
      <div className="border border-ghost bg-glass-lit px-8 py-12 md:px-14 md:py-16">
        <h2 id="join-heading" className="phosphor-hot max-w-3xl font-display text-4xl leading-tight md:text-6xl">
          Any degree, any year, any skill level.
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed">
          If you want to write code, learn something new, or meet people who do, you belong here.
        </p>
        <p className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3">
          <span aria-hidden="true" className="text-dim">
            join {site.shortName}? [Y/n]
          </span>
          <TermButton href="/join">Join {site.name}</TermButton>
        </p>
      </div>
    </section>
  );
}
