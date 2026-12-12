'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Terminal from './Terminal';
import { navItems, site } from '@/lib/site';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-night/85 backdrop-blur-sm">
      <nav
        aria-label="Main"
        className="mx-auto grid max-w-7xl grid-cols-[auto_1fr] items-center gap-x-6 gap-y-1.5 px-5 pt-4 pb-3 md:grid-cols-12 md:px-10"
      >
        <Link href="/" className="flex w-fit items-center gap-3 md:col-span-6" aria-label={`${site.name} home`}>
          <span aria-hidden="true" className="block h-5 w-5 bg-acid" />
          <span className="wide text-2xl font-extrabold tracking-tight">{site.name}</span>
        </Link>

        <ul className="flex flex-wrap items-center justify-end gap-x-1 text-sm md:col-span-6">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`block px-2 py-1 font-medium ${active ? 'bg-acid text-void' : 'hover:bg-acid hover:text-void'}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* The prompt sits under the wordmark, like a shell under a banner. */}
        <div className="col-span-2 md:col-span-6">
          <Terminal />
        </div>
      </nav>
    </header>
  );
}
