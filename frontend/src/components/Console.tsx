'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react';
import { Crosshair } from './Micro';
import { run } from '@/lib/shell';
import { site } from '@/lib/site';

type Line = { kind: 'in' | 'out' | 'sys'; text: string };

// Printed once on load; times are ms from mount.
const BOOT: { key: string; value: string; at: number }[] = [
  { key: 'link', value: `${site.host}.devs`, at: 150 },
  { key: 'members', value: 'ok', at: 400 },
  { key: 'modules', value: 'workshops, hack nights, oss', at: 650 },
  { key: 'ready', value: "type 'help'", at: 950 },
];

const PROMPT = `${site.shortName}@${site.host}:~$`;

/** The hero's interactive console: a sci-fi readout you can actually type into. */
export default function Console() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [booted, setBooted] = useState(true);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const raw = value.trim();
    const result = run(raw);
    if (raw) setHistory((h) => [...h, raw]);
    setValue('');
    setHistoryIndex(null);
    if (result.clear) {
      setBooted(false);
      setLines([]);
    } else {
      setLines((l) => [
        ...l,
        { kind: 'in', text: raw },
        ...result.output.map((text) => ({ kind: 'out' as const, text })),
      ]);
    }
    if (result.navigate) router.push(result.navigate);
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
      setHistoryIndex(next >= history.length ? null : next);
      setValue(next >= history.length ? '' : history[next]);
    }
  }

  return (
    <div className="crop flex [--crop:var(--color-chalk)] h-[22rem] flex-col border border-void-line bg-void text-phos outline-offset-2 focus-within:outline-2 focus-within:outline-chalk md:h-[24rem]">
      <div className="micro flex items-center justify-between border-b border-void-line px-4 py-2 text-phos-dim">
        <span>{PROMPT.replace(':~$', '')} / console</span>
        <span className="flex items-center gap-2">
          <span className="block h-1.5 w-1.5 bg-signal" />
          live
        </span>
      </div>

      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="flex-1 overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed"
      >
        {booted && (
          <div aria-hidden="true" className="text-phos-dim">
            {BOOT.map((l) => (
              <p
                key={l.key}
                className="boot-line flex justify-between gap-4"
                style={{ '--at': `${l.at}ms` } as CSSProperties}
              >
                <span>{l.key}</span>
                <span className="text-right text-phos">{l.value}</span>
              </p>
            ))}
          </div>
        )}
        <div role="log" aria-live="polite">
          {lines.map((l, i) =>
            l.kind === 'in' ? (
              <p key={i} className="mt-2">
                <span className="text-phos-dim">{PROMPT} </span>
                {l.text}
              </p>
            ) : (
              <p key={i} className="whitespace-pre-wrap text-phos/80">
                {l.text}
              </p>
            ),
          )}
        </div>
        <form onSubmit={onSubmit} className="mt-2 flex items-center">
          <label htmlFor="console-input" className="text-phos-dim">
            {PROMPT}
            <span className="sr-only"> Console: type help to see commands</span>
          </label>
          <input
            id="console-input"
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="ml-2 min-w-0 flex-1 bg-transparent text-phos caret-acid outline-none focus-visible:shadow-none focus-visible:outline-none"
          />
        </form>
      </div>

      <div className="micro flex items-center justify-between border-t border-void-line px-4 py-2 text-phos-dim">
        <span>{site.coords}</span>
        <Crosshair className="h-3 w-3" />
      </div>
    </div>
  );
}
