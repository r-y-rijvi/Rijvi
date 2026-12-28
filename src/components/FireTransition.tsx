import { useEffect, useRef } from 'react';

interface FireTransitionProps {
  direction: 'up' | 'down';
}

/**
 * Procedural animated crimson flame curtain mirroring the rising/descending fire
 * wipe between About -> Stats (#990000) and Stats -> Capabilities (#000000)
 * observed at 30.5s–36.2s in the meermohsin.me recording.
 */
export function FireTransition({ direction }: FireTransitionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(rect.width));
      canvas.height = Math.max(120, Math.floor(rect.height));
    };
    resize();
    window.addEventListener('resize', resize);

    const drawLayer = (
      w: number,
      h: number,
      fill: string,
      amp: number,
      freq: number,
      phase: number,
      baseFrac: number,
      isDown: boolean
    ) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      const baseY = isDown ? h * baseFrac : h * (1 - baseFrac);
      if (isDown) ctx.moveTo(0, 0);
      else ctx.moveTo(0, h);

      const step = Math.max(8, w / 95);
      for (let x = 0; x <= w + step; x += step) {
        const nx = x / w;
        const tongue =
          Math.sin(nx * freq * Math.PI + t * 2.2 + phase) * 0.55 +
          Math.sin(nx * freq * 2.3 * Math.PI - t * 3.1 + phase * 1.7) * 0.3 +
          Math.pow(Math.abs(Math.sin(nx * freq * 1.45 * Math.PI + t * 1.6 + phase)), 2.4) * 0.9;
        const sharp = Math.max(0, tongue);
        const y = isDown ? baseY + sharp * amp : baseY - sharp * amp;
        ctx.lineTo(x, y);
      }

      if (isDown) ctx.lineTo(w, 0);
      else ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    };

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const isDown = direction === 'down';
      ctx.clearRect(0, 0, w, h);

      // Ambient dark ember glow
      const grad = ctx.createLinearGradient(0, isDown ? 0 : h, 0, isDown ? h : 0);
      grad.addColorStop(0, '#990000');
      grad.addColorStop(0.55, 'rgba(153,0,0,0.22)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Three layered crimson tongues licking dynamically
      drawLayer(w, h, '#3d0002', h * 0.42, 7.5, 0.4, 0.28, isDown);
      drawLayer(w, h, '#d60407', h * 0.36, 11.2, 2.1, 0.2, isDown);
      drawLayer(w, h, '#990000', h * 0.3, 9.0, 4.0, 0.14, isDown);

      // Subtle rising crimson sparks/embers
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 97 + t * 18 * ((i % 3) + 1)) % w);
        const syProgress = (t * 0.45 + i * 0.17) % 1;
        const sy = isDown ? syProgress * h * 0.9 : h - syProgress * h * 0.9;
        const alpha = (1 - syProgress) * 0.78;
        ctx.fillStyle = `rgba(255, 52, 42, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        t += 0.025;
        raf = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [direction]);

  return (
    <div className="fire-transition" data-red-band="true" aria-hidden="true">
      <canvas ref={canvasRef} className="fire-transition__canvas" />
    </div>
  );
}
