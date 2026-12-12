import Link from 'next/link';
import { navItems, site } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="border-t border-ghost">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 pt-12 pb-16 text-sm md:grid-cols-[2fr_1fr_1fr] md:px-12">
        <div>
          <p className="phosphor-hot font-display text-2xl">{site.name}</p>
          <p className="mt-3 max-w-sm text-dim">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-dim">Pages</h2>
          <ul className="mt-3 space-y-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-hot">
                  {item.command}/
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-dim">Find us on</h2>
          <ul className="mt-3 space-y-2">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="hover:text-hot">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
