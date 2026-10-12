'use client';

import { useEffect, useRef } from 'react';

/**
 * Lightweight animated dot-grid background (stands in for CSESoc's Spline scene).
 * A slow diagonal wave brightens the dots, and dots near the pointer glow amber.
 * Renders a single static frame when the user prefers reduced motion.
 */
export default function Background() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gap = 28;
    const pointer = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;
    let frame = 0;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const time = t / 1000;
      for (let x = gap / 2; x < width; x += gap) {
        for (let y = gap / 2; y < height; y += gap) {
          const wave = (Math.sin((x + y) / 140 - time * 0.9) + 1) / 2; // 0..1
          const dist = Math.hypot(x - pointer.x, y - pointer.y);
          const near = Math.max(0, 1 - dist / 160);
          const r = 1 + wave * 0.6 + near * 1.6;
          if (near > 0.02) {
            ctx.fillStyle = `rgba(245, 184, 61, ${0.25 + near * 0.6})`;
          } else {
            ctx.fillStyle = `rgba(92, 200, 214, ${0.08 + wave * 0.22})`;
          }
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function loop(t: number) {
      draw(t);
      frame = requestAnimationFrame(loop);
    }

    function onPointerMove(e: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    }

    resize();
    window.addEventListener('resize', resize);
    if (reduceMotion) {
      draw(0);
    } else {
      window.addEventListener('pointermove', onPointerMove);
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_70%_40%,black_30%,transparent_75%)]"
    />
  );
}
