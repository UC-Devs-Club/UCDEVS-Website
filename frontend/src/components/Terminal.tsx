'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { run } from '@/lib/shell';

/**
 * Compact command field in the header, sharing the hero console's command set.
 * Prints the last line of output under the field. Up/Down cycle history.
 */
export default function Terminal() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [output, setOutput] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const raw = value.trim();
    if (raw) setHistory((h) => [...h, raw]);
    const result = run(raw);
    // The header has room for one line; `help` lists commands compactly.
    const text = raw === 'help' ? 'cd <page>  ls  whoami  join  clear' : result.output.at(-1);
    setOutput(result.clear || result.navigate ? null : (text ?? null));
    setValue('');
    setHistoryIndex(null);
    if (result.navigate) router.push(result.navigate);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') setOutput(null);
    if (!history.length) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next]);
    } else if (e.key === 'ArrowDown' && historyIndex !== null) {
      e.preventDefault();
      const next = historyIndex + 1;
      setHistoryIndex(next >= history.length ? null : next);
      setValue(next >= history.length ? '' : history[next]);
    }
  }

  return (
    <div className="relative">
      <form
        onSubmit={onSubmit}
        className="flex items-center gap-2 border border-void-line bg-void px-3 py-1.5 font-mono text-xs text-phos focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-chalk"
      >
        <label htmlFor="nav-terminal" className="text-phos-dim">
          <span aria-hidden="true">$</span>
          <span className="sr-only">Command: type help to see commands</span>
        </label>
        <input
          id="nav-terminal"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="type help"
          className="min-w-0 flex-1 bg-transparent caret-acid outline-none placeholder:text-phos-dim focus-visible:shadow-none focus-visible:outline-none"
        />
        <span aria-hidden="true" className="micro text-phos-dim">
          [↵]
        </span>
      </form>
      {output && (
        <p role="status" className="micro absolute top-full right-0 left-0 mt-1 bg-void px-3 py-1.5 text-phos">
          {output}
        </p>
      )}
    </div>
  );
}
