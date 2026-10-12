import type { ReactNode } from 'react';

/**
 * Wraps content in visible HTML-style tags, e.g.
 *   <h1>
 *   Hello, Canberra.
 *   </h1>
 * The signature look of the CSESoc site, reused across headings.
 */
export default function CodeTag({
  tag,
  children,
  className = '',
}: {
  tag: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <p aria-hidden="true" className="font-mono text-sm text-signal/80">
        &lt;{tag}&gt;
      </p>
      {children}
      <p aria-hidden="true" className="font-mono text-sm text-signal/80">
        &lt;/{tag}&gt;
      </p>
    </div>
  );
}
