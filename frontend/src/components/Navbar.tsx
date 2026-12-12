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
        className="mx-auto grid max-w-7xl grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2 px-5 py-3 md:grid-cols-12 md:px-10"
      >
        <Link href="/" className="flex items-center gap-2.5 md:col-span-3" aria-label={`${site.name} home`}>
          <span aria-hidden="true" className="block h-4 w-4 bg-acid" />
          <span className="wide text-lg font-extrabold tracking-tight">{site.name}</span>
        </Link>

        <ul className="flex flex-wrap items-center justify-end gap-x-1 text-sm md:col-span-5 md:justify-start">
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

        <div className="hidden md:col-span-4 md:block">
          <Terminal />
        </div>
      </nav>
    </header>
  );
}
