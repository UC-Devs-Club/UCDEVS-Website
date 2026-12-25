'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Logo from './Logo';
import Terminal from './Terminal';
import { navItems, site } from '@/lib/site';

/**
 * Site header. From md up: wordmark and links on one row, the terminal prompt under the wordmark.
 * Below md: wordmark and a Menu button, the prompt full width underneath, and the links in a
 * panel that drops down under the header. The panel closes on navigation, Escape or the button,
 * and the page behind it doesn't scroll while it's open.
 */
export default function Navbar() {
  const pathname = usePathname();
  // The page the menu was opened on. Navigating changes the path, which closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenOn(null);
        button.current?.focus();
      }
    };
    // Close if the window grows past the breakpoint while the menu is open.
    const wide = window.matchMedia('(min-width: 768px)');
    const onWide = () => wide.matches && setOpenOn(null);
    const scroll = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.body.style.overflow = scroll;
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-night/85 backdrop-blur-sm">
      <nav
        aria-label="Main"
        className="relative mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1.5 px-5 pt-4 pb-3 md:grid-cols-12 md:px-10"
      >
        <Link href="/" className="flex w-fit min-w-0 items-center gap-3 md:col-span-6" aria-label={`${site.name} home`}>
          <Logo size={36} priority />
          <span className="wide truncate text-2xl font-extrabold tracking-tight">{site.name}</span>
        </Link>

        {/* Desktop and tablet links. */}
        <ul className="hidden items-center justify-end gap-x-1 text-sm md:col-span-6 md:flex">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`block px-2 py-1 font-medium ${isActive(item.href) ? 'bg-acid text-void' : 'hover:bg-acid hover:text-void'}`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Phone menu button, styled like the site's terminal keys. */}
        <button
          ref={button}
          type="button"
          onClick={() => setOpenOn(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className={`flex items-center gap-2.5 border px-3 py-2 text-sm font-semibold md:hidden ${
            open ? 'border-acid bg-acid text-void' : 'border-chalk hover:bg-chalk hover:text-night'
          }`}
        >
          <span className="wide">{open ? 'Close' : 'Menu'}</span>
          <span aria-hidden="true" className="relative block h-3 w-4">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`absolute left-0 block h-0.5 w-4 bg-current motion-safe:transition-transform ${
                  i === 0 ? (open ? 'top-[5px] rotate-45' : 'top-0') : i === 1 ? (open ? 'top-[5px] scale-x-0' : 'top-[5px]') : open ? 'top-[5px] -rotate-45' : 'top-[10px]'
                }`}
              />
            ))}
          </span>
        </button>

        {/* The prompt sits under the wordmark, like a shell under a banner. */}
        <div className="col-span-2 min-w-0 md:col-span-6">
          <Terminal />
        </div>

        {open && (
          <div
            ref={panel}
            id="mobile-menu"
            className="absolute inset-x-0 top-full h-[calc(100dvh-100%)] overflow-y-auto border-t border-rule bg-night md:hidden"
          >
            <ul className="px-5 pt-2">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="border-b border-chalk/25">
                    <Link
                      href={item.href}
                      onClick={() => setOpenOn(null)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-baseline justify-between gap-4 py-5 ${active ? 'text-acid' : 'hover:text-acid'}`}
                    >
                      <span className="display text-4xl">{item.label}</span>
                      {/* The same page from the terminal. */}
                      <span aria-hidden="true" className="font-mono text-xs text-graphite">
                        cd {item.command}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <ul className="micro flex flex-wrap gap-x-5 gap-y-2 px-5 py-6 text-graphite">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="hover:bg-acid hover:text-void">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}
