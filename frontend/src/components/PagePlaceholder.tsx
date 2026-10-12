import Link from 'next/link';
import CodeTag from './CodeTag';

/** Temporary body for routes that exist so navigation works, but aren't built yet. */
export default function PagePlaceholder({ title, todo }: { title: string; todo: string[] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-10 xl:px-16">
      <CodeTag tag="h1">
        <h1 className="my-1 text-5xl font-bold tracking-tight md:text-6xl">{title}</h1>
      </CodeTag>
      <div className="mt-12 rounded-lg border border-line bg-ink-raised p-6 font-mono text-sm">
        <p className="text-muted">{'// TODO: this page is a stub'}</p>
        <ul className="mt-3 space-y-1">
          {todo.map((item) => (
            <li key={item}>
              <span className="text-signal">[ ]</span> {item}
            </li>
          ))}
        </ul>
      </div>
      <Link href="/" className="link-underline mt-8 inline-block font-mono text-sm text-signal">
        ← cd ~
      </Link>
    </section>
  );
}
