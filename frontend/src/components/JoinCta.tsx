import TermButton from './TermButton';
import { Barcode, Ticks } from './Micro';
import { site } from '@/lib/site';

export default function JoinCta() {
  return (
    <section aria-labelledby="join-heading" className="mx-auto max-w-7xl px-5 py-20 md:px-10">
      <div className="border border-acid bg-acid text-void">
        <div className="hazard h-2.5 border-b border-void" aria-hidden="true" />
        <div className="grid gap-y-8 px-6 py-10 md:grid-cols-12 md:px-10 md:py-14">
          <div className="micro flex flex-col gap-3 md:col-span-3">
            <span>Membership / open</span>
            <Barcode value="join" />
          </div>
          <div className="md:col-span-9">
            <h2 id="join-heading" className="display max-w-4xl text-5xl md:text-7xl">
              Any degree, any year, any skill level.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-snug">
              If you want to write code, learn something new, or meet people who do, you belong here.
            </p>
            <div className="mt-8">
              <TermButton href="/join" variant="dark" glyph="↵">
                Join {site.name}
              </TermButton>
            </div>
          </div>
        </div>
        <Ticks className="mx-6 mb-3 md:mx-10" />
      </div>
    </section>
  );
}
