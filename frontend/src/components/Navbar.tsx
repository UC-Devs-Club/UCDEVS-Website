'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Terminal from './Terminal';
import { navItems, site } from '@/lib/site';

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const cwd = pathname === '/' ? '~' : `~${pathname}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/70 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 md:px-10 xl:px-16">
        <div className="min-w-0 flex-1">
          <Link href="/" className="group inline-flex items-baseline gap-2" aria-label={`${site.name} home`}>
            <span className="font-mono text-accent transition-transform group-hover:-translate-x-0.5">&lt;</span>
            <span className="text-xl font-bold tracking-tight">{site.name}</span>
            <span className="font-mono text-accent transition-transform group-hover:translate-x-0.5">/&gt;</span>
          </Link>
          <p className="mt-1 flex max-w-md items-center font-mono text-sm">
            <span className="text-prompt">
              {site.shortName}@{site.host}
            </span>
            <span className="text-muted">:</span>
            <span className="text-signal">{cwd}</span>
            <span className="mr-2 text-muted">$</span>
            <Terminal />
          </p>
        </div>

        <ul className="hidden items-center gap-8 font-mono text-sm md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`link-underline transition-colors hover:text-accent ${active ? 'text-accent' : 'text-paper'}`}
                >
                  <span className="text-muted">{'// '}</span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          className="font-mono text-sm md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? '[ close ]' : '[ menu ]'}
        </button>
      </nav>

      {open && (
        <ul id="mobile-menu" className="border-t border-line/60 px-5 py-4 font-mono md:hidden">
          {navItems.map((item, i) => (
            <li key={item.href} className="animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
              <Link href={item.href} onClick={() => setOpen(false)} className="block py-2 hover:text-accent">
                <span className="text-muted">{'// '}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
