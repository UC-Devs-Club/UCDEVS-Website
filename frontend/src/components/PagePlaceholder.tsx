import Link from 'next/link';
import PageHeader from './PageHeader';

/** Temporary body for routes that exist so navigation works, but aren't built yet. */
export default function PagePlaceholder({ title, path, todo }: { title: string; path: string; todo: string[] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
      <PageHeader title={title} path={path} />
      <div className="grid md:grid-cols-12">
        <div className="crop border-t border-chalk pt-5 md:col-span-6 md:col-start-4">
          <p className="micro flex items-center gap-2 text-graphite">
            <span aria-hidden="true" className="block h-1.5 w-1.5 bg-signal" />
            Under construction
          </p>
          <ul className="mt-5 space-y-3">
            {todo.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden="true" className="mt-1.5 block h-3 w-3 shrink-0 border border-chalk" />
                {item}
              </li>
            ))}
          </ul>
          <Link
            href="/"
            className="mt-10 inline-block text-sm font-semibold underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void"
          >
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
