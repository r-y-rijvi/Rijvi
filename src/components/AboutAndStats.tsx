import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COURSES, PROFILE, STATS } from '../data/portfolio';
import { FireTransition } from './FireTransition';

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_LINES = ['THIS WILL', 'FEEL'];
const BIO_STATEMENT =
  "I'm a CSE undergraduate at Daffodil International University. I build autonomous robots, AIoT prototypes, and interactive web applications—driven by competitive programming and working toward a career in game development and AI.";

export function AboutAndStats() {
  const aboutRef = useRef<HTMLElement | null>(null);
  const statsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Exact random-stagger scale: 0.5 -> 1 letter reveal on "THIS WILL FEEL DIFFERENT"
      const letters = aboutRef.current?.querySelectorAll('.about-letter');
      if (letters?.length) {
        gsap.from(letters, {
          opacity: 0,
          scale: 0.48,
          transformOrigin: '50% 100%',
          duration: 1.15,
          stagger: { each: 0.045, from: 'random' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: aboutRef.current,
            start: 'top 62%',
            once: true,
          },
        });
      }

      // Exact blurred random-stagger word reveal on editorial statement (.cinematic-text)
      const words = aboutRef.current?.querySelectorAll('.cin-word');
      if (words?.length) {
        gsap.fromTo(
          words,
          { opacity: 0, y: 48, filter: 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1.6,
            ease: 'power4.out',
            stagger: { each: 0.035, from: 'random' },
            scrollTrigger: {
              trigger: aboutRef.current?.querySelector('.about__statement'),
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      // Exact random-stagger char blur-to-sharp reveal for every .facts-box row
      statsRef.current?.querySelectorAll('.stats-row').forEach((row) => {
        const nums = row.querySelectorAll('.fact-char');
        const rightWords = row.querySelectorAll('.fact-word');
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: 'top 72%',
            once: true,
          },
        });
        tl.fromTo(
          nums,
          { opacity: 0, y: 52, filter: 'blur(6px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1.35,
            ease: 'expo.out',
            stagger: { each: 0.045, from: 'random' },
          }
        ).fromTo(
          rightWords,
          { opacity: 0, y: 22, filter: 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.9,
            ease: 'power4.out',
            stagger: { each: 0.035, from: 'random' },
          },
          '-=0.85'
        );
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section id="about" ref={aboutRef} className="about">
        <div className="about__eyebrow">About Me · {PROFILE.fullName}</div>
        <h2 className="about__mega">
          {STATEMENT_LINES.map((line) => (
            <span key={line} className="about__mega-line">
              {line.split('').map((ch, idx) => (
                <span key={idx} className="about-letter">
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}
            </span>
          ))}
          <span className="about__mega-script about-letter">Different.</span>
        </h2>

        <div className="about__grid">
          <p className="about__statement">
            {BIO_STATEMENT.split(' ').map((word, idx) => (
              <span key={idx} className="cin-word">
                {word}{' '}
              </span>
            ))}
          </p>

          <div className="about__details reveal-up">
            <div className="about__row">
              <div className="about__row-label">Education</div>
              <div className="about__row-value">{PROFILE.degree}</div>
              <div className="about__row-sub">{PROFILE.university}</div>
            </div>

            <div className="about__row">
              <div className="about__row-label">Competitive Programming</div>
              <div className="about__row-value">
                CodeChef {PROFILE.codechefTier} · Peak {PROFILE.codechefPeak}
              </div>
              <div className="about__row-sub">
                Handle: {PROFILE.codechefHandle} · Take-Off Preliminary 12th Place
              </div>
            </div>

            <div className="about__row">
              <div className="about__row-label">Technical Tracks</div>
              <div className="about__courses">
                {COURSES.map((course) => (
                  <div key={course.name} className="about__course-item">
                    <span>{course.name}</span>
                    <span className="about__course-status">{course.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rising animated crimson flames erupting UP into solid #990000 Stats band */}
      <FireTransition direction="up" />

      <section id="stats" ref={statsRef} className="stats-band" data-red-band="true" aria-label="Highlights">
        <div className="stats-band__list">
          {STATS.map((stat) => (
            <div key={stat.label} className="stats-row">
              <div className="stats-row__number">
                {stat.value.split('').map((ch, i) => (
                  <span key={i} className="fact-char">
                    {ch}
                  </span>
                ))}
              </div>
              <div className="stats-row__right">
                <div className="stats-row__label">
                  {stat.label.split(' ').map((w, i) => (
                    <span key={i} className="fact-word">
                      {w}{' '}
                    </span>
                  ))}
                </div>
                <p className="stats-row__detail">
                  {stat.detail.split(' ').map((w, i) => (
                    <span key={i} className="fact-word">
                      {w}{' '}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Descending crimson flames dissolving #990000 back into pure obsidian void */}
      <FireTransition direction="down" />
    </>
  );
}
