import Link from 'next/link';
import PageHeader from './PageHeader';

/** Temporary body for routes that exist so navigation works, but aren't built yet. */
export default function PagePlaceholder({ title, path, todo }: { title: string; path: string; todo: string[] }) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 md:px-12">
      <PageHeader title={title} path={path} />
      <div className="max-w-2xl border border-ghost bg-glass-lit p-6 text-sm">
        <p className="text-dim">This page is still being built. Planned:</p>
        <ul className="mt-4 space-y-2">
          {todo.map((item) => (
            <li key={item}>
              <span aria-hidden="true" className="text-dim">[ ] </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <Link href="/" className="term-link mt-10 inline-block text-sm">
        Back to home
      </Link>
    </section>
  );
}
