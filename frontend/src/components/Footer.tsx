import Link from 'next/link';
import { navItems, site } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[2fr_1fr_1fr] md:px-10 xl:px-16">
        <div>
          <p className="text-lg font-bold">
            <span className="font-mono text-accent">&lt;</span>
            {site.name}
            <span className="font-mono text-accent">/&gt;</span>
          </p>
          <p className="mt-2 max-w-sm text-sm text-muted">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <p className="font-mono text-xs text-muted">{'// pages'}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-accent">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="font-mono text-xs text-muted">{'// socials'}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="hover:text-accent">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-8 font-mono text-xs text-muted md:px-10 xl:px-16">
        exit 0 · built by students, for students
      </p>
    </footer>
  );
}
