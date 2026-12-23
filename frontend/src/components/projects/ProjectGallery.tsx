'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import type { ImageAsset } from '@/lib/content/schema';

/** How long each image shows before the slideshow moves on. */
const SLIDE_MS = 6000;

const REDUCE = '(prefers-reduced-motion: reduce)';
function subscribeReduce(onChange: () => void) {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

/**
 * Image carousel for a project page. Slides sit in a horizontal scroll-snap track, so swiping
 * and trackpads work natively; the buttons, thumbnails and arrow keys scroll the same track.
 * Every image is shown whole (object-contain), whatever its shape.
 *
 * With more than one image it is a slideshow: a progress bar fills over SLIDE_MS and the
 * slide advances when it ends, so pausing the bar pauses the show. It pauses on hover, on
 * keyboard focus, off screen, in a background tab and from the Pause button; it starts paused
 * for people who ask for reduced motion. Any move restarts the bar.
 */
export default function ProjectGallery({ images, title }: { images: ImageAsset[]; title: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;
  const current = images[index];

  const section = useRef<HTMLElement>(null);
  // Null until the reader presses Play or Pause; until then, reduced motion means paused.
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const reduceMotion = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);
  const paused = userPaused ?? reduceMotion;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);
  const running = count > 1 && !paused && !hovered && !focused && visible && !tabHidden;

  useEffect(() => {
    const el = section.current;
    if (!el || count < 2) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [count]);

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const next = (i + count) % count;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ left: next * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    },
    [count],
  );

  // The scroll position is the source of truth, so swipes update the counter too.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setIndex(Math.round(el.scrollLeft / el.clientWidth)));
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index - 1);
    }
  }

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      ref={section}
      aria-roledescription="carousel"
      aria-label={`${title} images`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
    >
      <div className="crop relative text-chalk/60">
        <div
          ref={track}
          tabIndex={count > 1 ? 0 : undefined}
          onKeyDown={count > 1 ? onKeyDown : undefined}
          aria-label={count > 1 ? 'Images. Use the left and right arrow keys to move between them.' : undefined}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <div
              key={img.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className="relative aspect-[4/3] w-full shrink-0 snap-center bg-night-raised md:aspect-[16/9]"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width: 1280px) 1200px, 100vw"
                placeholder="blur"
                blurDataURL={img.blur}
                priority={i === 0}
                className="object-contain"
              />
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <div aria-hidden="true" className="h-0.5 bg-chalk/10">
          {/* Restarted by key on every move; its end is what advances the slideshow. */}
          <div
            key={index}
            onAnimationEnd={() => go(index + 1)}
            className="h-full origin-left bg-acid"
            style={{ animation: `gallery-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: running ? 'running' : 'paused' }}
          />
        </div>
      )}

      <div className="mt-4 grid gap-y-3 md:grid-cols-12 md:items-start">
        {/* Quiet while it rotates by itself, so screen readers aren't interrupted every few seconds. */}
        <p className="micro flex items-center gap-3 text-graphite md:col-span-3" aria-live={running ? 'off' : 'polite'}>
          {count > 1 && (
            <span className="text-chalk">
              {pad(index + 1)} / {pad(count)}
            </span>
          )}
        </p>
        <p className="text-chalk/80 md:col-span-6">{current?.caption}</p>
        {count > 1 && (
          <div className="flex gap-2 md:col-span-3 md:justify-end">
            <button
              type="button"
              onClick={() => setUserPaused(!paused)}
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
              className="micro border border-chalk px-3 py-2 hover:bg-chalk hover:text-night"
            >
              {paused ? '▶' : '❚❚'}
            </button>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous image"
              className="micro border border-chalk px-3 py-2 hover:bg-chalk hover:text-night"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next image"
              className="micro border border-chalk px-3 py-2 hover:bg-chalk hover:text-night"
            >
              →
            </button>
          </div>
        )}
      </div>

      {count > 1 && (
        <ul className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <li key={img.src} className="shrink-0">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`Show image ${i + 1} of ${count}`}
                aria-current={i === index ? 'true' : undefined}
                className={`relative block h-14 w-20 overflow-hidden border md:h-16 md:w-24 ${
                  i === index ? 'border-acid' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <Image src={img.src} alt="" fill sizes="96px" style={{ objectPosition: img.focus }} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
