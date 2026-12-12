import { site } from '@/lib/site';

/**
 * The monitor around the page: glass optics over the content, the plastic
 * bezel, its lighting, and the chin with the badge and power LED.
 * Purely decorative and pointer-transparent.
 */
export default function Casing() {
  return (
    <div aria-hidden="true">
      <div className="crt-glass" />
      <div className="crt-bezel" />
      <div className="crt-shade" />
      <div className="crt-chin hidden items-center justify-between px-10 md:flex">
        <span className="emboss font-display text-sm tracking-wide">{site.name}</span>
        <span className="flex items-center gap-3">
          <span className="emboss text-[0.65rem]">power</span>
          <span className="led block h-2 w-2 rounded-full" />
        </span>
      </div>
    </div>
  );
}
