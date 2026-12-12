import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-7xl flex-col justify-center px-6 py-24 md:px-12">
      <p aria-hidden="true" className="text-sm text-dim">
        $ cd ./this-page
      </p>
      <h1 className="phosphor-hot mt-4 font-display text-5xl leading-none md:text-7xl">404</h1>
      <p className="mt-4 text-lg">No such file or directory. The link may be old, or the page may have moved.</p>
      <Link href="/" className="term-link mt-10 w-fit text-sm">
        Back to home
      </Link>
    </section>
  );
}
