'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { navItems } from '@/lib/site';

/**
 * Inline shell in the navbar. Supports:
 *   cd <page> | cd ~ | cd .. | cd /   navigate
 *   ls                                list pages
 *   help                              list commands
 *   clear                             clear output
 * Up/Down arrows cycle through history.
 */
export default function Terminal() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [output, setOutput] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  const pages = navItems.map((item) => item.command);

  function run(raw: string) {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const target = args.join(' ').replace(/^\/+|\/+$/g, '').replace(/^~\/?/, '');

    switch (cmd) {
      case '':
        return null;
      case 'cd': {
        if (!target || target === '..' || args[0] === '~' || args[0] === '/') {
          router.push('/');
          return null;
        }
        const match = navItems.find((item) => item.command === target.toLowerCase());
        if (match) {
          router.push(match.href);
          return null;
        }
        return `cd: no such directory: ${target}`;
      }
      case 'ls':
        return pages.map((p) => `${p}/`).join('  ');
      case 'help':
        return 'cd <page>  ls  clear  help';
      case 'clear':
        return null;
      default:
        return `command not found: ${cmd}. try 'help'`;
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (value.trim()) setHistory((h) => [...h, value.trim()]);
    setOutput(run(value));
    setValue('');
    setHistoryIndex(null);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!history.length) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next]);
    } else if (e.key === 'ArrowDown' && historyIndex !== null) {
      e.preventDefault();
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(null);
        setValue('');
      } else {
        setHistoryIndex(next);
        setValue(history[next]);
      }
    }
  }

  return (
    <span className="relative inline-flex min-w-0 flex-1 items-center md:max-w-56">
      <form onSubmit={onSubmit} className="flex min-w-0 flex-1 items-center border-b border-transparent focus-within:border-hot">
        <label htmlFor="nav-terminal" className="sr-only">
          Terminal: type cd followed by a page name to navigate
        </label>
        <input
          id="nav-terminal"
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="type help"
          className="w-full min-w-0 bg-transparent text-hot caret-hot outline-none placeholder:text-dim/70 focus-visible:outline-none"
        />
      </form>
      {output && (
        <span
          role="status"
          className="absolute right-0 top-full mt-2 whitespace-nowrap border border-ghost bg-glass-lit px-2 py-1 text-xs text-phosphor md:right-auto md:left-0"
        >
          {output}
        </span>
      )}
    </span>
  );
}
