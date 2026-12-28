import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { PHOTO_JOURNAL, PROFILE } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function PhotoJournalSection() {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const active = selectedIdx !== null ? PHOTO_JOURNAL[selectedIdx] : null;

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Staggered vertical parallax lift on middle column matching meermohsin.me frames 29–30
      const midCards = gridRef.current?.querySelectorAll('.journal__card:nth-child(3n + 2)');
      midCards?.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 24 },
          {
            y: -68,
            ease: 'none',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          }
        );
      });
    }, gridRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selectedIdx === null) return;
      if (e.key === 'Escape') setSelectedIdx(null);
      if (e.key === 'ArrowRight')
        setSelectedIdx((i) => (i === null ? 0 : (i + 1) % PHOTO_JOURNAL.length));
      if (e.key === 'ArrowLeft')
        setSelectedIdx((i) =>
          i === null ? 0 : (i - 1 + PHOTO_JOURNAL.length) % PHOTO_JOURNAL.length
        );
    };
    if (selectedIdx !== null) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [selectedIdx]);

  return (
    <>
      <section id="journal" className="journal" aria-label="Visual Journal">
        <div className="journal__header reveal-up">
          <h2 className="journal__title">
            VISUAL
            <br />
            <span>Journal</span>
          </h2>
          <p className="journal__intro">
            High-contrast sky studies, lunar phases, and night light captured between builds and
            contests around Dhaka.
          </p>
        </div>

        <div ref={gridRef} className="journal__grid">
          {PHOTO_JOURNAL.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              data-cursor="view"
              className="journal__card reveal-up"
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="journal__media">
                <img src={photo.src} alt={photo.title} loading="lazy" />
              </div>
              <span className="journal__card-title">{photo.title}</span>
              <span className="journal__card-meta">{photo.meta}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Fullscreen Frosted Crimson Modal Reader */}
      {active && selectedIdx !== null && (
        <div className="photo-modal" role="dialog" aria-modal="true" aria-label={active.title}>
          <div className="photo-modal__left">
            <div className="photo-modal__meta">
              {active.category} · {active.date}
            </div>
            <div className="photo-modal__head">
              <h3 className="photo-modal__title">{active.title}</h3>
              <button
                type="button"
                className="circle-close"
                onClick={() => setSelectedIdx(null)}
                aria-label="Close photograph viewer"
              >
                <X size={20} />
              </button>
            </div>
            <p className="photo-modal__story">{active.story}</p>
            <div className="photo-modal__nav">
              <button
                type="button"
                className="photo-modal__nav-btn"
                onClick={() =>
                  setSelectedIdx((selectedIdx - 1 + PHOTO_JOURNAL.length) % PHOTO_JOURNAL.length)
                }
                aria-label="Previous photograph"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                className="photo-modal__nav-btn"
                onClick={() => setSelectedIdx((selectedIdx + 1) % PHOTO_JOURNAL.length)}
                aria-label="Next photograph"
              >
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="photo-modal__signature">{PROFILE.fullName}</div>
          </div>

          <div className="photo-modal__media">
            <img src={active.src} alt={active.title} />
          </div>
        </div>
      )}
    </>
  );
}
