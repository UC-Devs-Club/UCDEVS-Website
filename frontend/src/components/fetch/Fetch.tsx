import FetchIcon, { type FetchIconName } from './FetchIcon';

/** Row key colours, as in a riced fastfetch config. */
export const TONE = {
  green: 'text-acid',
  orange: 'text-signal',
  pink: 'text-ansi-pink',
  yellow: 'text-ansi-yellow',
  blue: 'text-ansi-blue',
  magenta: 'text-ansi-magenta',
  cyan: 'text-ansi-cyan',
  white: 'text-chalk',
} as const;
export type Tone = keyof typeof TONE;

export type FetchRow = { icon: FetchIconName; key: string; tone: Tone; value: React.ReactNode };

/** Link style for values inside a fetch. */
export const fetchLink = 'text-chalk underline decoration-chalk/30 underline-offset-4 hover:bg-acid hover:text-void hover:decoration-transparent';

/** The club logo as the "distro" art, in figlet's ANSI Shadow lettering. */
const LOGO = [
  '██╗   ██╗ ██████╗',
  '██║   ██║██╔════╝',
  '██║   ██║██║',
  '██║   ██║██║',
  '╚██████╔╝╚██████╗',
  ' ╚═════╝  ╚═════╝',
  '',
  '██████╗ ███████╗██╗   ██╗███████╗',
  '██╔══██╗██╔════╝██║   ██║██╔════╝',
  '██║  ██║█████╗  ██║   ██║███████╗',
  '██║  ██║██╔══╝  ╚██╗ ██╔╝╚════██║',
  '██████╔╝███████╗ ╚████╔╝ ███████║',
  '╚═════╝ ╚══════╝  ╚═══╝  ╚══════╝',
];

/** `icon key : value` rows as a definition list. */
export function FetchRows({ rows, className = '' }: { rows: FetchRow[]; className?: string }) {
  return (
    <dl className={className}>
      {rows.map((r) => (
        <div key={r.key} className="flex">
          <dt className={`flex shrink-0 gap-2 ${TONE[r.tone]}`}>
            <FetchIcon name={r.icon} className="mt-[0.3em]" />
            <span>{r.key}</span>
            <span className="pr-[1ch] text-chalk/60">:</span>
          </dt>
          <dd className="min-w-0 break-words">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * System monospace for block and box-drawing art (the logo, `━━──` bars). The site's
 * Martian Mono lacks those glyphs, and mixing fonts breaks the alignment.
 */
export const GLYPH_FONT = 'ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, monospace';

/** fastfetch's colour blocks, drawn as rings like the "◉" palette in many rices. */
const DOTS = ['text-graphite', 'text-ansi-pink', 'text-acid', 'text-ansi-yellow', 'text-ansi-blue', 'text-ansi-magenta', 'text-ansi-cyan', 'text-chalk'];

function Dots() {
  return (
    <div aria-hidden className="flex gap-2.5">
      {DOTS.map((c) => (
        <span key={c} className={`flex size-3.5 items-center justify-center rounded-full border-[1.5px] border-current ${c}`}>
          <span className="size-1.5 rounded-full bg-current" />
        </span>
      ))}
    </div>
  );
}

/**
 * A riced fastfetch readout: gradient ASCII logo on the left; on the right a palette row, an
 * optional motto, then blocks of `icon key : value` rows separated by blank lines.
 * A container query sets logo and info side by side when the panel is wide enough.
 * Decoration is aria-hidden; screen readers get the label and a definition list per block.
 */
export default function Fetch({
  label,
  motto,
  blocks,
  children,
}: {
  label: string;
  motto?: React.ReactNode;
  blocks: FetchRow[][];
  /** A dashboard shown under the readout, in the same window. */
  children?: React.ReactNode;
}) {
  return (
    <figure aria-label={label} className="@container border border-void-line bg-void font-mono text-xs leading-[1.7] text-chalk/85 @2xl:text-[0.8125rem]">
      <div className="flex flex-col gap-6 p-5 @2xl:flex-row @2xl:gap-10 @2xl:p-7">
        <pre
          aria-hidden
          style={{ fontFamily: GLYPH_FONT }}
          className="w-fit shrink-0 bg-gradient-to-b from-acid via-ansi-cyan to-ansi-magenta bg-clip-text text-[0.6875rem] leading-[1.15] text-transparent @2xl:pt-8 @2xl:text-[0.8125rem]"
        >
          {LOGO.join('\n')}
        </pre>

        <div className="min-w-0 flex-1">
          <Dots />
          {motto && (
            <p className="mt-4 flex gap-2.5">
              <FetchIcon name="eye" className="mt-[0.3em] text-chalk/70" />
              <span>{motto}</span>
            </p>
          )}

          {blocks
            .filter((b) => b.length)
            .map((rows, i) => (
              <FetchRows key={i} rows={rows} className="mt-5" />
            ))}

          <div className="mt-6">
            <Dots />
          </div>
        </div>
      </div>
      {children && <div className="border-t border-dashed border-void-line p-5 @2xl:p-7">{children}</div>}
    </figure>
  );
}
