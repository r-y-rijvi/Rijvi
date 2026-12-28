import { useEffect, useRef } from 'react';
import { COMMUNITIES, RECOGNITIONS } from '../data/portfolio';

/**
 * Interactive low-poly black & crimson perspective wireframe terrain
 * matching meermohsin.me's 3D red terrain under Awards & Recognitions.
 */
function CrimsonTerrainCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let pointerX = 0;
    let time = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const cols = 30;
    const rows = 14;

    const draw = () => {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      ctx.clearRect(0, 0, w, h);

      const points: { x: number; y: number }[][] = [];
      for (let r = 0; r < rows; r++) {
        const rowPts: { x: number; y: number }[] = [];
        const depth = r / (rows - 1);
        const perspective = 0.25 + depth * 0.95;
        const baseY = h * 0.16 + Math.pow(depth, 1.38) * h * 0.92;

        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1) - 0.5;
          const x = w * 0.5 + (u * w * 1.45 + pointerX * 36 * depth) * perspective;
          const wave =
            Math.sin(c * 0.48 + time * 0.9) * Math.cos(r * 0.65 - time * 0.45) * 28 * depth +
            Math.sin((c - r) * 0.35 + time * 0.5) * 14 * depth;
          rowPts.push({ x, y: baseY - wave });
        }
        points.push(rowPts);
      }

      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        const alpha = 0.14 + (r / rows) * 0.48;
        ctx.strokeStyle = `rgba(214, 4, 7, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const p = points[r][c];
          if (c === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      for (let c = 0; c < cols; c++) {
        ctx.strokeStyle = 'rgba(153, 0, 0, 0.28)';
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const p = points[r][c];
          if (r === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      time += 0.014;
      raf = requestAnimationFrame(draw);
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      draw();
      cancelAnimationFrame(raf);
    } else {
      draw();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={ref} className="recognitions__terrain" aria-hidden="true" />;
}

export function RecognitionsSection() {
  return (
    <section className="recognitions" aria-label="Competitions and Recognitions">
      <CrimsonTerrainCanvas />

      <div className="recognitions__inner">
        <div className="recognitions__lockup reveal-up">
          <span className="recognitions__script">Competitions &amp;</span>
          <h2 className="recognitions__heading">Recognitions</h2>
          <p className="recognitions__sub">
            Forged in obsession, tested on robotics arenas, AI stages, and timed algorithmic
            contests.
          </p>
        </div>

        <div className="recognitions__cards">
          {RECOGNITIONS.map((item) => (
            <article key={item.id} className="rec-card reveal-up">
              <div>
                <div className="rec-card__badge">{item.badge}</div>
                <h3 className="rec-card__title">{item.title}</h3>
                <p className="rec-card__project">{item.project}</p>
              </div>
              <div className="rec-card__footer">
                <span>{item.type}</span>
                <span>{item.year}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="communities-strip reveal-up">
          <span className="communities-strip__label">Active Communities</span>
          {COMMUNITIES.map((club) => (
            <span key={club} className="communities-strip__item">
              {club}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
