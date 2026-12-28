import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { PHOTO_JOURNAL, PROFILE } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function PhotoJournalSection() {
  const secRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const modalImgRef = useRef<HTMLImageElement | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const active = selectedIdx !== null ? PHOTO_JOURNAL[selectedIdx] : null;

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Exact blurred upward word reveal on VISUAL JOURNAL heading (ref_anim_1.txt!)
      const hw = secRef.current?.querySelectorAll('.jh-word');
      if (hw?.length) {
        gsap.fromTo(
          hw,
          { yPercent: 120, opacity: 0, filter: 'blur(5px)' },
          {
            yPercent: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 1.1,
            stagger: 0.05,
            ease: 'expo.out',
            scrollTrigger: { trigger: secRef.current, start: 'top 62%', once: true },
          }
        );
      }

      // Exact middle-column scrubbed vertical parallax lift (frames 29–30!)
      gridRef.current?.querySelectorAll('.journal__card:nth-child(3n + 2)').forEach((card) => {
        gsap.fromTo(
          card,
          { y: -90 },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 85%',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, secRef);

    return () => ctx.revert();
  }, []);

  // Cinematic inset(50%) rotate(-10deg) scale(0.7) modal entrance (exact aM() in ref_anim_1.txt!)
  useEffect(() => {
    if (selectedIdx === null) return;
    document.body.style.overflow = 'hidden';
    const m = modalRef.current;
    const im = modalImgRef.current;
    if (m) {
      gsap.fromTo(
        m,
        { clipPath: 'inset(50% 50% 50% 50%)', rotate: -10, scale: 0.72, opacity: 0 },
        { clipPath: 'inset(0% 0% 0% 0%)', rotate: 0, scale: 1, opacity: 1, duration: 1.05, ease: 'power4.inOut' }
      );
    }
    if (im) {
      gsap.fromTo(
        im,
        { clipPath: 'inset(100% 0 0 0)' },
        { clipPath: 'inset(0% 0 0 0)', duration: 0.9, delay: 0.35, ease: 'power4.out' }
      );
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowRight')
        setSelectedIdx((i) => (i === null ? 0 : (i + 1) % PHOTO_JOURNAL.length));
      if (e.key === 'ArrowLeft')
        setSelectedIdx((i) => (i === null ? 0 : (i - 1 + PHOTO_JOURNAL.length) % PHOTO_JOURNAL.length));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [selectedIdx]);

  const closeModal = () => {
    const m = modalRef.current;
    if (!m) {
      setSelectedIdx(null);
      return;
    }
    gsap.to(m, {
      clipPath: 'inset(50% 50% 50% 50%)',
      rotate: -10,
      scale: 0.72,
      opacity: 0,
      duration: 0.65,
      ease: 'power4.inOut',
      onComplete: () => setSelectedIdx(null),
    });
  };

  return (
    <>
      <section id="journal" ref={secRef} className="journal" aria-label="Visual Journal">
        <div className="journal__header">
          <h2 className="journal__title">
            <span className="jh-mask"><span className="jh-word">VISUAL</span></span>
            <br />
            <span className="jh-mask"><span className="jh-word journal__title-script">Journal</span></span>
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
              className="journal__card"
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

      {active && selectedIdx !== null && (
        <div ref={modalRef} className="photo-modal" role="dialog" aria-modal="true" aria-label={active.title}>
          <div className="photo-modal__left">
            <div className="photo-modal__meta">
              {active.category} · {active.date}
            </div>
            <div className="photo-modal__head">
              <h3 className="photo-modal__title">{active.title}</h3>
              <button
                type="button"
                className="circle-close"
                onClick={closeModal}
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
                onClick={() => setSelectedIdx((selectedIdx - 1 + PHOTO_JOURNAL.length) % PHOTO_JOURNAL.length)}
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
            <img ref={modalImgRef} src={active.src} alt={active.title} />
          </div>
        </div>
      )}
    </>
  );
}
