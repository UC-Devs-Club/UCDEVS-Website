import Link from 'next/link';

export default function JoinCta() {
  return (
    <section aria-labelledby="join-heading" className="mx-auto max-w-7xl px-5 py-24 md:px-10 xl:px-16">
      <div className="relative overflow-hidden rounded-xl border border-line bg-ink-raised p-10 md:p-16">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl"
        />
        <p className="font-mono text-sm text-muted">{'// 03 get involved'}</p>
        <h2 id="join-heading" className="mt-4 max-w-2xl text-4xl font-bold tracking-tight md:text-5xl">
          Any degree, any year, any skill level.
        </h2>
        <p className="mt-4 max-w-xl text-paper/75">
          If you want to write code, learn something new, or meet people who do, you belong here.
        </p>
        <Link
          href="/join"
          className="mt-8 inline-block rounded-md bg-accent px-5 py-3 font-mono text-sm font-semibold text-ink transition hover:brightness-110"
        >
          $ git clone ucdevs
        </Link>
      </div>
    </section>
  );
}
