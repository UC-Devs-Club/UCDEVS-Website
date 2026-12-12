import Link from 'next/link';
import { Barcode } from './Micro';
import { navItems, site } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="border-t border-rule bg-void text-chalk">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-14 pb-10 md:grid-cols-12 md:px-10">
        <div className="md:col-span-6">
          <p className="flex items-center gap-2.5">
            <span aria-hidden="true" className="block h-4 w-4 bg-acid" />
            <span className="wide text-xl font-extrabold tracking-tight">{site.name}</span>
          </p>
          <p className="mt-4 max-w-sm text-chalk/70">{site.tagline}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <h2 className="micro text-phos-dim">Pages</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:bg-acid hover:text-void">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <h2 className="micro text-phos-dim">Find us on</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="hover:bg-acid hover:text-void">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="micro mx-auto flex max-w-7xl items-center justify-between gap-4 border-t border-void-line px-5 py-4 text-phos-dim md:px-10">
        <span>{site.coords}</span>
        <Barcode value={site.shortName} className="text-phos-dim" />
      </div>
    </footer>
  );
}
