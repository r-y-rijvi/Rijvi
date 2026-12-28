import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MILESTONES } from '../data/portfolio';
import { CircuitSigil } from './CircuitSigil';

gsap.registerPlugin(ScrollTrigger);

/**
 * Exact replica of rec_140838 (6.9s–16.1s):
 * - Staggered right-aligned crimson display quote:
 *   "From the First Idea to the Final Frame Every Step Is Crafted to Create an Unforgettable Digital Experience."
 * - Full-bleed sticky volumetric vertical red spotlight shining onto a glowing crimson floor
 * - Dramatic dark silhouette of a man standing in the light with long forward shadow + giant red winged sigil behind him
 * - 4 alternating left/right skill steps (Discovery, Creative Direction, Digital Craftsmanship, Launch & Evolution)
 *   scrolling cleanly past the standing silhouette!
 */
export function JourneySection() {
  const secRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Exact blurred upward word reveal on staggered heading
      const hw = secRef.current?.querySelectorAll('.j-word');
      if (hw?.length) {
        gsap.fromTo(
          hw,
          { opacity: 0, y: 72, filter: 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            stagger: 0.04,
            duration: 0.85,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: secRef.current?.querySelector('.spotlight-intro'),
              start: 'top 76%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // Parallax drift on the crimson winged crown & standing silhouette backdrop
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current.querySelector('.spotlight-man-wrap'),
          { yPercent: 10, scale: 0.96 },
          {
            yPercent: -6,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: secRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      // Alternate milestone cards slide & unblur cleanly on scroll
      secRef.current?.querySelectorAll('.milestone').forEach((card) => {
        const ws = card.querySelectorAll('.m-word');
        gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })
          .fromTo(card, { y: 110, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: 'power4.out' })
          .fromTo(
            ws,
            { opacity: 0, y: 34, filter: 'blur(3px)' },
            { opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.022, duration: 0.5, ease: 'power3.out' },
            '-=0.45'
          );
      });
    }, secRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={secRef} className="journey-spotlight" aria-label="Process and standing spotlight">
      {/* Sticky full-viewport volumetric red beam + glowing floor + standing silhouette man */}
      <div ref={bgRef} className="spotlight-sticky" aria-hidden="true">
        <div className="spotlight-beam-cone" />
        <div className="spotlight-beam-core" />
        <div className="spotlight-floor-glow" />
        <div className="spotlight-crown">
          <CircuitSigil />
        </div>

        {/* High-contrast standing man silhouette casting long forward shadow toward camera */}
        <div className="spotlight-man-wrap">
          <div className="spotlight-man-shadow" />
          <svg className="spotlight-man-svg" viewBox="0 0 220 520" fill="#040000">
            {/* Head */}
            <ellipse cx="110" cy="48" rx="22" ry="27" />
            {/* Neck */}
            <rect x="98" y="70" width="24" height="22" />
            {/* Sharp tailored jacket shoulders & torso */}
            <path d="M52 102 C62 88, 158 88, 168 102 L176 196 L160 202 L152 146 L146 278 L142 308 L78 308 L74 278 L68 146 L60 202 L44 196 Z" />
            {/* Arms resting cleanly at sides */}
            <path d="M54 106 L38 228 L42 292 L58 292 L62 218 L68 140 Z" />
            <path d="M166 106 L182 228 L178 292 L162 292 L158 218 L152 140 Z" />
            {/* Trousers & grounded stance */}
            <path d="M79 306 L110 306 L106 492 L82 492 L76 392 Z" />
            <path d="M110 306 L141 306 L144 392 L138 492 L114 492 Z" />
            {/* Subtle shoes planted in crimson haze */}
            <ellipse cx="91" cy="496" rx="17" ry="7" />
            <ellipse cx="129" cy="496" rx="17" ry="7" />
          </svg>
        </div>
      </div>

      {/* Scrolling Foreground Content */}
      <div className="spotlight-foreground">
        {/* Exact staggered quote matching rec_140838 8.1s–9.2s */}
        <div className="spotlight-intro">
          <h2 className="spotlight-headline">
            {'From the First Idea to the Final Frame Every Step Is Crafted to Create an Unforgettable'
              .split(' ')
              .map((w, i) => (
                <span key={i} className="j-word">
                  {w}{' '}
                </span>
              ))}
            <em className="j-word">Digital Experience.</em>
          </h2>
          <p className="spotlight-sub">
            Every project is approached with intention—not assumptions. Through robotics, code, and
            algorithmic discipline, each stage builds systems that are visually striking,
            technically sharp, and engineered to leave a lasting impression.
          </p>
        </div>

        {/* 4 Alternating Left/Right Milestones scrolling past the standing man */}
        <div className="spotlight-steps">
          {MILESTONES.map((m) => (
            <article key={m.step} className={`milestone milestone--${m.align}`}>
              <div className="milestone__step">Stage {m.step}</div>
              <h3 className="milestone__title m-word">{m.title}</h3>
              <div className="milestone__subtitle m-word">{m.subtitle}</div>
              <p className="milestone__desc">
                {m.description.split(' ').map((w, i) => (
                  <span key={i} className="m-word">
                    {w}{' '}
                  </span>
                ))}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
