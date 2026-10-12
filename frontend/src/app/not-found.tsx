import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-7xl flex-col justify-center px-5 py-24 font-mono md:px-10 xl:px-16">
      <p className="text-muted">$ cd ./this-page</p>
      <h1 className="mt-4 text-4xl font-bold text-accent md:text-6xl">404: no such file or directory</h1>
      <Link href="/" className="link-underline mt-8 w-fit text-signal">
        cd ~
      </Link>
    </section>
  );
}
