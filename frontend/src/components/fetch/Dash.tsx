import { buildGrid, shortDate } from '@/lib/activity';
import type { GhItem, LanguageShare } from '@/lib/github';
import { fetchLink } from './Fetch';

/**
 * Pieces of the GitHub-style dashboard under a fetch panel, after the gh-dash look:
 * a contribution grid, underlined cyan section headings, `━━──` language bars and item lists.
 */

export function DashSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0">
      <h3 className="mb-3 w-fit font-bold tracking-wide text-ansi-cyan uppercase underline decoration-ansi-cyan/50 underline-offset-[5px]">
        {title}
      </h3>
      {children}
    </section>
  );
}

const SHADES = ['bg-chalk/[0.07]', 'bg-acid/30', 'bg-acid/55', 'bg-acid/80', 'bg-acid'];

/**
 * A year of squares, one per day, shaded by count, with month labels on top.
 * Screen readers get the summary in `label`; each square has a hover title.
 */
export function ActivityGrid({
  counts,
  asOf,
  unit,
  heading,
}: {
  counts: Record<string, number>;
  asOf: string;
  /** Singular and plural, e.g. ['commit', 'commits']. */
  unit: [string, string];
  heading: (total: number) => React.ReactNode;
}) {
  const grid = buildGrid(counts, asOf);
  const cols = { gridTemplateColumns: `repeat(${grid.weeks.length}, minmax(0, 1fr))` };
  return (
    <div className="max-w-3xl">
      <p className="mb-3 text-chalk">{heading(grid.total)}</p>
      <div aria-hidden className="grid gap-[2px] text-[0.625rem] leading-none text-graphite" style={cols}>
        {grid.months.map((m, i) => (
          <span
            key={m.col}
            // Every other month on narrow panels, so the labels don't run together.
            className={`pb-1.5 whitespace-nowrap ${i % 2 ? '@max-xl:invisible' : ''}`}
            style={{ gridColumnStart: m.col + 1, gridRow: 1 }}
          >
            {m.label}
          </span>
        ))}
      </div>
      <div
        role="img"
        aria-label={`${grid.total} ${grid.total === 1 ? unit[0] : unit[1]} in the year to ${shortDate(asOf)}`}
        className="grid grid-flow-col grid-rows-7 gap-[2px]"
        style={cols}
      >
        {grid.weeks.flat().map((cell, i) =>
          cell ? (
            <span
              key={cell.date}
              title={`${cell.count || 'No'} ${cell.count === 1 ? unit[0] : unit[1]} on ${shortDate(cell.date)}`}
              className={`aspect-square rounded-[2px] ${SHADES[cell.level]}`}
            />
          ) : (
            <span key={`x${i}`} />
          ),
        )}
      </div>
    </div>
  );
}

const LANG_TONES = ['text-ansi-cyan', 'text-ansi-magenta', 'text-ansi-yellow', 'text-ansi-blue', 'text-ansi-pink'];

/** Top languages as `━━━━────` bars (a heavy stroke over a hairline track) with percentages. */
export function LanguageBars({ languages }: { languages: LanguageShare[] }) {
  if (!languages.length) return <p className="text-chalk/60">No code detected yet.</p>;
  return (
    <ul className="space-y-0.5">
      {languages.map((l, i) => {
        const tone = l.name === 'Other' ? 'text-graphite' : LANG_TONES[i % LANG_TONES.length];
        return (
          <li key={l.name} className="grid grid-cols-[11ch_minmax(6ch,20ch)_7ch] items-center gap-x-3">
            <span className="truncate">{l.name}</span>
            <span aria-hidden className={`relative h-[3px] ${tone}`}>
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-chalk/20" />
              <span className="absolute inset-y-0 left-0 rounded-full bg-current" style={{ width: `max(3px, ${l.percent}%)` }} />
            </span>
            <span className={`text-right ${tone}`}>{l.percent < 0.1 ? '<0.1' : l.percent.toFixed(1)}%</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Issues or pull requests: `#12 title  repo`, one line each. */
export function ItemList({ items, showRepo = false, max = 4 }: { items: GhItem[]; showRepo?: boolean; max?: number }) {
  if (!items.length) return null;
  return (
    <ul className="mt-1.5 space-y-0.5">
      {items.slice(0, max).map((item) => (
        <li key={item.url} className="flex min-w-0 gap-2">
          <span className="shrink-0 text-graphite">#{item.number}</span>
          <a href={item.url} target="_blank" rel="noreferrer" className={`min-w-0 truncate ${fetchLink}`}>
            {item.title}
          </a>
          {showRepo && <span className="ml-auto hidden shrink-0 pl-2 text-graphite @md:inline">{item.repo.split('/')[1]}</span>}
        </li>
      ))}
      {items.length > max && <li className="text-graphite">and {items.length - max} more</li>}
    </ul>
  );
}
