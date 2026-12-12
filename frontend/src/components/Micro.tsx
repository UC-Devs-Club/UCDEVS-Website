/**
 * Micrographic marks. Each one encodes something real (a path, a position)
 * so the decoration is also information.
 */

/** Deterministic barcode generated from a string, e.g. the current path. */
export function Barcode({ value, className = '' }: { value: string; className?: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const ch of `*${value}*`) {
    const code = ch.charCodeAt(0);
    for (let bit = 0; bit < 5; bit++) {
      const w = (code >> bit) & 1 ? 2 : 1;
      if (bit % 2 === 0) bars.push({ x, w });
      x += w + 1;
    }
  }
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${x} 20`}
      preserveAspectRatio="none"
      className={`block h-5 fill-current ${className}`}
      style={{ width: `${x * 1.5}px` }}
    >
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={20} />
      ))}
    </svg>
  );
}

/** Registration crosshair. */
export function Crosshair({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={`h-4 w-4 stroke-current ${className}`} fill="none">
      <path d="M8 0v16M0 8h16" strokeWidth="1" />
      <circle cx="8" cy="8" r="4" strokeWidth="1" />
    </svg>
  );
}

/** Ruler ticks across a module edge. */
export function Ticks({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-2 ${className}`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 8px), repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 40px)',
        backgroundSize: '100% 50%, 100% 100%',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'bottom, bottom',
      }}
    />
  );
}
