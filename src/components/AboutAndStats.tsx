import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COURSES, PROFILE, STATS } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_LINES = ['THIS WILL', 'FEEL'];

export function AboutAndStats() {
  const aboutRef = useRef<HTMLElement | null>(null);
  const tearRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Letter-by-letter scrubbed reveal matching meermohsin.me ("THIS WILL FEEL DIFFERENT")
      const letters = aboutRef.current?.querySelectorAll('.about-letter');
      if (letters && letters.length > 0) {
        gsap.fromTo(
          letters,
          { opacity: 0.14, y: 28, scale: 0.92 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            stagger: 0.04,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: aboutRef.current,
              start: 'top 78%',
              end: 'center 52%',
              scrub: 0.8,
            },
          }
        );
      }

      // Subtle rising parallax on the crimson falling-figure silhouette inside the torn-paper banner
      const sil = tearRef.current?.querySelector('.torn-banner__silhouette');
      if (sil) {
        gsap.fromTo(
          sil,
          { y: -28 },
          {
            y: 32,
            ease: 'none',
            scrollTrigger: {
              trigger: tearRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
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
          <p className="about__statement reveal-up">
            I&apos;m a CSE undergraduate at <em>{PROFILE.university}</em>. I build autonomous
            robots, AIoT prototypes, and interactive web applications—driven by competitive
            programming and working toward a career in <em>game development</em> and <em>AI</em>.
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

      {/* Full-bleed solid #990000 crimson band with black Ruthie numerals */}
      <section id="stats" className="stats-band" data-red-band="true" aria-label="Highlights">
        <div className="stats-band__list">
          {STATS.map((stat) => (
            <div key={stat.label} className="stats-row reveal-up">
              <div className="stats-row__number">{stat.value}</div>
              <div className="stats-row__right">
                <div className="stats-row__label">{stat.label}</div>
                <p className="stats-row__detail">{stat.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Exact full-bleed double-edged jagged white-rimmed torn-paper crimson banner (full_15_46.0s.jpg) */}
      <section ref={tearRef} className="torn-banner" data-red-band="true" aria-hidden="true">
        <svg className="torn-banner__edge torn-banner__edge--top" viewBox="0 0 1440 70" preserveAspectRatio="none">
          <polygon
            fill="#000000"
            points="0,0 1440,0 1440,28 1390,34 1340,18 1280,40 1220,24 1165,44 1105,22 1045,38 985,16 925,42 865,24 805,36 740,14 680,40 620,20 560,46 500,26 440,42 380,18 320,38 260,20 200,44 140,26 80,40 30,22 0,32"
          />
          <polyline
            fill="none"
            stroke="#f5f5f5"
            strokeWidth="5"
            points="0,32 30,22 80,40 140,26 200,44 260,20 320,38 380,18 440,42 500,26 560,46 620,20 680,40 740,14 805,36 865,24 925,42 985,16 1045,38 1105,22 1165,44 1220,24 1280,40 1340,18 1390,34 1440,28"
          />
        </svg>

        <div className="torn-banner__inner">
          <div className="torn-banner__left">
            The build was
            <br />
            always
            <br />
            <span className="torn-banner__script">part</span> of the path.
          </div>

          <svg className="torn-banner__silhouette" viewBox="0 0 180 340" fill="#090000">
            <circle cx="90" cy="48" r="22" />
            <path d="M58 84C68 74 112 74 122 84L148 164L130 172L112 122L118 228L124 316L98 318L90 226L80 318L54 314L62 228L68 122L50 172L32 164Z" />
          </svg>

          <div className="torn-banner__right">
            And from that point,
            <br />
            every system began to
            <br />
            rebuild with intention.
          </div>
        </div>

        <svg className="torn-banner__edge torn-banner__edge--bottom" viewBox="0 0 1440 70" preserveAspectRatio="none">
          <polygon
            fill="#000000"
            points="0,70 1440,70 1440,36 1385,22 1320,44 1255,20 1190,42 1125,24 1060,46 995,22 930,40 865,18 800,44 735,24 670,42 605,16 540,40 475,26 410,48 345,22 280,44 215,20 150,42 85,24 25,38 0,30"
          />
          <polyline
            fill="none"
            stroke="#f5f5f5"
            strokeWidth="5"
            points="0,30 25,38 85,24 150,42 215,20 280,44 345,22 410,48 475,26 540,40 605,16 670,42 735,24 800,44 865,18 930,40 995,22 1060,46 1125,24 1190,42 1255,20 1320,44 1385,22 1440,36"
          />
        </svg>
      </section>
    </>
  );
}
