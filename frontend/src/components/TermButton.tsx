import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Buttons on the glass. `primary` is inverse video, the brightest thing a
 * monochrome terminal can draw; `secondary` is a bracketed TUI control.
 */
export default function TermButton({
  href,
  children,
  variant = 'primary',
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  external?: boolean;
}) {
  const className =
    variant === 'primary'
      ? 'inverse inline-block px-5 py-2.5 font-medium transition-[filter] hover:brightness-110 active:brightness-90'
      : 'inline-block px-1 py-2.5 text-phosphor hover:text-hot';

  const content =
    variant === 'primary' ? (
      children
    ) : (
      <>
        <span aria-hidden="true" className="text-dim">[ </span>
        {children}
        <span aria-hidden="true" className="text-dim"> ]</span>
      </>
    );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}
