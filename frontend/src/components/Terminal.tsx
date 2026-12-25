'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { complete, run } from '@/lib/shell';
import { site } from '@/lib/site';

type Line = { kind: 'in' | 'out'; text: string };

const SCROLLBACK = 14;

/**
 * The header prompt: `devs@uc:~$ _`.
 * Enter runs a command, Tab completes like bash, Up/Down walk history,
 * Escape clears the output (or the line). Tab twice with nothing to
 * complete lets focus move on, so keyboard users are never trapped.
 * A tap or click outside hides the output without clearing it (phones have no
 * Escape); focusing the prompt again or running a command shows it again.
 */
export default function Terminal() {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const lastKeyWasTab = useRef(false);

  const [value, setValue] = useState('');
  const [caret, setCaret] = useState(0);
  const [scroll, setScroll] = useState(0);
  const [focused, setFocused] = useState(false);
  // Output belongs to the page it was printed on; navigating hides it.
  const [output, setOutput] = useState<{ path: string; lines: Line[] }>({ path: pathname, lines: [] });
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  // Hidden by a tap outside, but kept, so it can come back.
  const [dismissed, setDismissed] = useState(false);

  const cwd = pathname === '/' ? '~' : `~${pathname}`;
  const prompt = `${site.shortName}@${site.host}:${cwd}$`;
  const lines = output.path === pathname ? output.lines : [];
  const showOutput = lines.length > 0 && !dismissed;

  useEffect(() => {
    if (!showOutput) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setDismissed(true);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [showOutput]);

  function print(newLines: Line[]) {
    setDismissed(false);
    setOutput((o) => ({
      path: pathname,
      lines: [...(o.path === pathname ? o.lines : []), ...newLines].slice(-SCROLLBACK),
    }));
  }

  function syncCaret() {
    const el = inputRef.current;
    if (!el) return;
    setCaret(el.selectionStart ?? el.value.length);
    setScroll(el.scrollLeft);
  }

  function setInput(next: string) {
    setValue(next);
    // Put the caret at the end after programmatic changes (completion, history).
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.setSelectionRange(next.length, next.length);
      syncCaret();
    });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const raw = value.trim();
    const result = run(raw);
    if (raw) setHistory((h) => [...h, raw]);
    setHistoryIndex(null);
    setInput('');
    if (result.clear) {
      setOutput({ path: pathname, lines: [] });
    } else if (raw) {
      print([{ kind: 'in', text: raw }, ...result.output.map((text) => ({ kind: 'out' as const, text }))]);
    }
    if (result.navigate) router.push(result.navigate);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    const repeatedTab = lastKeyWasTab.current;
    lastKeyWasTab.current = e.key === 'Tab' && !e.shiftKey;

    if (e.key === 'Tab' && !e.shiftKey) {
      const result = complete(value, repeatedTab);
      const nothingToDo = result.value === value && !result.candidates;
      // Second Tab with nothing to complete: let the browser move focus on.
      if (nothingToDo && repeatedTab) return;
      e.preventDefault();
      if (result.candidates) {
        print([
          { kind: 'in', text: value },
          { kind: 'out', text: result.candidates.join('   ') },
        ]);
      }
      if (result.value !== value) setInput(result.value);
      return;
    }

    if (e.key === 'Escape') {
      if (lines.length) setOutput({ path: pathname, lines: [] });
      else setInput('');
      return;
    }

    if (!history.length) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown' && historyIndex !== null) {
      e.preventDefault();
      const next = historyIndex + 1;
      setHistoryIndex(next >= history.length ? null : next);
      setInput(next >= history.length ? '' : history[next]);
    }
  }

  return (
    <div ref={rootRef} className="relative font-mono text-sm">
      <form onSubmit={onSubmit} className="flex items-baseline" onClick={() => inputRef.current?.focus()}>
        {/* The path truncates on narrow screens so a long route can't widen the page. */}
        <label htmlFor="terminal" className="flex min-w-0 max-w-[85%] whitespace-nowrap">
          <span className="font-semibold text-acid">
            {site.shortName}@{site.host}
          </span>
          <span className="text-chalk">:</span>
          <span className="min-w-0 truncate text-chalk/60">{cwd}</span>
          <span className="text-chalk">$</span>
          <span className="sr-only">
            Terminal. Type help to see commands. Tab completes. Press Escape, or Tab twice with nothing to complete,
            to move on.
          </span>
        </label>

        <span className="relative min-w-0 flex-1">
          <input
            id="terminal"
            ref={inputRef}
            value={value}
            maxLength={60}
            onChange={(e) => {
              setValue(e.target.value);
              syncCaret();
            }}
            onKeyDown={onKeyDown}
            onKeyUp={syncCaret}
            onSelect={syncCaret}
            onScroll={syncCaret}
            onFocus={() => {
              setFocused(true);
              setDismissed(false);
              syncCaret();
            }}
            onBlur={() => setFocused(false)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="type help"
            className="w-full bg-transparent text-chalk caret-transparent outline-none placeholder:text-transparent focus:placeholder:text-chalk/40 focus-visible:shadow-none focus-visible:outline-none"
          />
          {/* Underscore cursor; the native caret is hidden. Positions are in ch: the font is monospaced. */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0.5 h-[2px] w-[1ch] bg-acid ${focused ? 'animate-blink' : ''}`}
            style={{ left: `calc(${focused ? caret : value.length}ch - ${scroll}px)` }}
          />
        </span>
      </form>

      {showOutput && (
        <div
          role="log"
          aria-live="polite"
          className="absolute top-full left-0 z-50 mt-2 w-[min(32rem,calc(100vw-2.5rem))] border border-void-line bg-void px-3 py-2.5 text-xs leading-relaxed"
        >
          {lines.map((l, i) =>
            l.kind === 'in' ? (
              <p key={i} className="mt-1.5 first:mt-0">
                <span className="text-phos-dim">{prompt} </span>
                <span className="text-chalk">{l.text}</span>
              </p>
            ) : (
              <p key={i} className="whitespace-pre-wrap text-phos">
                {l.text}
              </p>
            ),
          )}
          <p className="micro mt-2 border-t border-void-line pt-1.5 text-phos-dim">
            <span className="pointer-coarse:hidden">esc to clear, click outside to hide</span>
            <span className="hidden pointer-coarse:inline">tap outside to hide</span>
          </p>
        </div>
      )}
    </div>
  );
}
