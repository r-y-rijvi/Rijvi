import { useEffect, useRef } from 'react';

/**
 * Interactive obsidian & crimson atmospheric cursor glow matching
 * meermohsin.me's WebGL fluid ambience with zero frame drops.
 */
export function AmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const target = { x: width * 0.72, y: height * 0.35 };
    const current = { x: width * 0.72, y: height * 0.35 };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });

    const render = () => {
      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const g = ctx.createRadialGradient(
        current.x,
        current.y,
        0,
        current.x,
        current.y,
        Math.max(width, height) * 0.28
      );
      g.addColorStop(0, 'rgba(214, 4, 7, 0.14)');
      g.addColorStop(0.45, 'rgba(153, 0, 0, 0.05)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      rafId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />;
}
