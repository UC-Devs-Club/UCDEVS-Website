'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Terminal from './Terminal';
import { navItems, site } from '@/lib/site';

// Home is window 0, like the first window of a tmux session.
const windows = [{ label: '~', href: '/' }, ...navItems.map((item) => ({ label: item.command, href: item.href }))];

/** A tmux status line: session name, the window list as navigation, and a live prompt. */
export default function Navbar() {
  const pathname = usePathname();
  const cwd = pathname === '/' ? '~' : `~${pathname}`;

  return (
    <header className="sticky top-(--bezel) z-40 border-b border-ghost bg-glass">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl flex-col gap-y-1 px-5 pt-4 pb-2 md:pt-5 md:pb-3 md:flex-row md:items-center md:gap-x-8 md:px-12"
      >
        <div className="flex min-w-0 items-start gap-x-4">
          <Link href="/" className="inverse hidden shrink-0 px-2 font-display md:block" aria-label={`${site.name} home`}>
            [{site.shortName}]
          </Link>
          <ul className="flex flex-wrap items-center gap-1 text-sm">
            {windows.map((w, i) => {
              const active = w.href === '/' ? pathname === '/' : pathname.startsWith(w.href);
              return (
                <li key={w.href}>
                  <Link
                    href={w.href}
                    aria-current={active ? 'page' : undefined}
                    className={`block px-2 py-0.5 ${active ? 'inverse' : 'text-dim hover:text-hot'}`}
                  >
                    <span aria-hidden="true">{i}:</span>
                    {w.label}
                    <span aria-hidden="true">{active ? '*' : ' '}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex min-w-0 flex-1 items-center text-sm md:justify-end">
          <span className="shrink-0 text-dim">
            {site.shortName}@{site.host}:{cwd}$&nbsp;
          </span>
          <Terminal />
        </div>
      </nav>
    </header>
  );
}
