import Image from 'next/image';
import logo from '@/assets/ucdevs-logo.png';

/**
 * The club logo (square, on its own indigo field).
 * Decorative by default: it always sits next to the "UC DEVS" name or inside a labelled link.
 * Pass `alt` when it stands alone.
 */
export default function Logo({
  size,
  alt = '',
  priority = false,
  className = '',
}: {
  size: number;
  alt?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={logo}
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      className={`block shrink-0 bg-logo ${className}`}
    />
  );
}
