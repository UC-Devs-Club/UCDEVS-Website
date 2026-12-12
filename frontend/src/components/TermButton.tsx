import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * `primary` is an acid fill; `secondary` is a chalk outline; `dark` sits on acid.
 * Both carry a small mono key glyph, like a labelled control on hardware.
 */
export default function TermButton({
  href,
  children,
  variant = 'primary',
  external = false,
  glyph,
}: {
  href: string;
  children: ReactNode;
  /** `dark` is for use on acid surfaces. */
  variant?: 'primary' | 'secondary' | 'dark';
  external?: boolean;
  /** Key label shown after the text, e.g. ↵. Defaults to ↵ on primary. */
  glyph?: string;
}) {
  const key = glyph ?? (variant === 'primary' ? '↵' : undefined);
  const tone = {
    primary: 'border-acid bg-acid text-void hover:border-chalk hover:bg-chalk',
    secondary: 'border-chalk text-chalk hover:bg-chalk hover:text-night',
    dark: 'border-void bg-void text-acid hover:bg-night',
  }[variant];
  const className = `inline-flex items-center gap-3 border px-4 py-2.5 text-sm font-semibold wide ${tone}`;

  const content = (
    <>
      {children}
      {key && (
        <span aria-hidden="true" className="micro opacity-70">
          [{key}]
        </span>
      )}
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
