import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MILESTONES } from '../data/portfolio';
import { CircuitSigil } from './CircuitSigil';

gsap.registerPlugin(ScrollTrigger);

export function JourneySection() {
  const secRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Exact word-by-word blur-to-sharp reveal (toggleActions: play none none reverse)
      const headWords = secRef.current?.querySelectorAll('.j-word');
      if (headWords?.length) {
        gsap.fromTo(
          headWords,
          { opacity: 0, y: 70, filter: 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            stagger: 0.045,
            duration: 0.85,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: secRef.current?.querySelector('.journey__headline'),
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      secRef.current?.querySelectorAll('.milestone').forEach((card) => {
        const ws = card.querySelectorAll('.m-word');
        gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        })
          .fromTo(card, { y: 110, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: 'power4.out' })
          .fromTo(
            ws,
            { opacity: 0, y: 36, filter: 'blur(3px)' },
            { opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.025, duration: 0.55, ease: 'power3.out' },
            '-=0.45'
          );
      });
    }, secRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={secRef} className="journey" aria-label="Journey and process">
      <div className="journey__crown" aria-hidden="true">
        <CircuitSigil />
      </div>

      <div className="journey__intro">
        <div className="journey__kicker">The Trajectory</div>
        <h2 className="journey__headline">
          {'From the first line of C++ to the '.split(' ').map((w, i) => (
            <span key={i} className="j-word">
              {w}{' '}
            </span>
          ))}
          <em className="j-word">final prototype</em>
          {' — every stage forged with intention.'.split(' ').map((w, i) => (
            <span key={`b-${i}`} className="j-word">
              {' '}{w}
            </span>
          ))}
        </h2>
      </div>

      <div className="journey__timeline">
        <div className="journey__beam-halo" aria-hidden="true" />
        <div className="journey__beam" aria-hidden="true" />

        {MILESTONES.map((m) => (
          <article key={m.step} className={`milestone milestone--${m.align}`}>
            <span className="milestone__node" aria-hidden="true" />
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
    </section>
  );
}
