/**
 * Small line icons for fetch rows, standing in for a Nerd Font's glyphs.
 * 24×24 viewBox, drawn in currentColor so each takes its row's colour.
 */
const PATHS = {
  box: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9',
  pulse: 'M3 12h4l2-5 4 10 2-5h6',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  handshake: 'M8.5 14.5 6 12l4-4 2 1 2-1 4 4-5.5 5.5a1.5 1.5 0 0 1-2-2M3 11l3 1M21 11l-3 1',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  layers: 'm12 3 9 5-9 5-9-5zM3 13l9 5 9-5',
  branch: 'M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 9a9 9 0 0 1-9 9',
  star: 'm12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  code: 'm8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',
  issue: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  user: 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21a8 8 0 0 1 16 0',
  users: 'M9 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 13.5a7 7 0 0 1 4 6.5',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  home: 'M3 11 12 3l9 8M5 9.5V21h14V9.5',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21M12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9S9.5 5.7 12 3',
  terminal: 'M3 4h18v16H3zM7 9l3 3-3 3M12 15h5',
} as const;

export type FetchIconName = keyof typeof PATHS;

export default function FetchIcon({ name, className = '' }: { name: FetchIconName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`inline-block size-[1.1em] shrink-0 align-[-0.2em] ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
