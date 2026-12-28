import { useEffect, useState } from 'react';
import { CircuitSigil } from './CircuitSigil';

interface PreloaderProps {
  onDone: () => void;
}

export function Preloader({ onDone }: PreloaderProps) {
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const dismiss = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onDone, 850);
  };

  useEffect(() => {
    const start = performance.now();
    const duration = 950;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setLeaving(true);
          window.setTimeout(onDone, 850);
        }, 260);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <div
      className={`preloader ${leaving ? 'is-leaving' : ''}`}
      onClick={dismiss}
      role="button"
      tabIndex={0}
      aria-label="Enter portfolio"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') dismiss();
      }}
    >
      <CircuitSigil className="preloader__sigil" />
      <div className="preloader__count">{String(count).padStart(3, '0')}</div>
      <div className="preloader__prompt">Click anywhere to activate the experience</div>
    </div>
  );
}
