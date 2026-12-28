import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAPABILITIES } from '../data/portfolio';
import { CircuitSigil } from './CircuitSigil';

gsap.registerPlugin(ScrollTrigger);

/**
 * Exact sequence from rec_143029 (3.4s -> 28.9s):
 * 1) Red wireframe perspective box draws itself on scroll
 * 2) LEGACY (giant red Ruthie) with floating mouse-following 3D card +
 *    user's exact points: 3D Web Developer / Problem Solver / Robotics & IoT Builder
 * 3) 3D WEB (giant red Ruthie) with exact points:
 *    Frontend Engineering / Three.js / WebGL / GSAP Animation / Performance Optimization
 * 4) Full-screen crimson expanding block with falling silhouette ->
 *    pulls open jagged white-rimmed torn-paper edges with the EXACT quote:
 *    "The fall was always part of the path." / "And from that point, everything began to rebuild with intention."
 */
export function CapabilitiesSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const floatCardRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  // Mouse-following 3D tilted red preview card (exact uM ticker in ref_bundle.js)
  useEffect(() => {
    const el = floatCardRef.current;
    if (!el || window.innerWidth <= 860) return;

    let rx = window.innerWidth / 2;
    let ry = window.innerHeight / 2;
    let tx = rx;
    let ty = ry;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const ticker = () => {
      rx += (tx - rx) * 0.11;
      ry += (ty - ry) * 0.11;
      const dx = (rx - window.innerWidth / 2) * 0.22;
      const dy = (ry - window.innerHeight / 2) * 0.16;
      const rotY = gsap.utils.mapRange(0, window.innerWidth, -38, 38, rx);
      const rotX = gsap.utils.mapRange(0, window.innerHeight, 22, -22, ry);
      gsap.set(el, {
        x: dx,
        y: dy,
        rotationX: rotX,
        rotationY: rotY,
        transformPerspective: 1100,
        transformOrigin: 'center center',
        force3D: true,
      });
    };
    gsap.ticker.add(ticker);

    return () => {
      gsap.ticker.remove(ticker);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  // Pinned ScrollTrigger choreography matching rec_143029 frame-by-frame
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      const lines = sec.querySelectorAll<SVGGeometryElement>('.wire-draw');
      lines.forEach((line) => {
        if (typeof line.getTotalLength === 'function') {
          const len = line.getTotalLength();
          gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        }
      });

      // Stage 0: LEGACY visible first; Stage 1: 3D WEB hidden below mask
      gsap.set('.cap-word-0 .cap-char', { yPercent: 0, opacity: 1 });
      gsap.set('.cap-pts-0 .cap-pt', { yPercent: 0, opacity: 1 });
      gsap.set('.cap-word-1 .cap-char', { yPercent: 125, opacity: 0 });
      gsap.set('.cap-pts-1 .cap-pt', { yPercent: 125, opacity: 0 });

      // Stage 2: Rising crimson block (rec_143029 18.7s) -> pulls jagged torn edges (20.4s)
      gsap.set('.torn-overlay', { yPercent: 100 });
      gsap.set('.torn-banner__edge--top', { yPercent: -100 });
      gsap.set('.torn-banner__edge--bottom', { yPercent: 100 });
      gsap.set('.torn-line-inner', { yPercent: 125 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: '+=460%',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setActiveIdx(self.progress < 0.36 ? 0 : 1);
          },
        },
      });

      // Draw crimson wireframe grid progressively
      tl.to(lines, { strokeDashoffset: 0, duration: 1.5, stagger: 0.08, ease: 'none' }, 0);

      // Intro emblem gently shrinks back into top-center behind LEGACY
      tl.to('.cap-crest-hero', { scale: 0.55, y: -155, opacity: 0.32, duration: 1.2, ease: 'power2.inOut' }, 0.3);

      // Transition LEGACY -> 3D WEB (rec_143029 10.2s–17.0s)
      tl.to('.cap-word-0 .cap-char', { yPercent: -125, opacity: 0, stagger: 0.025, duration: 0.65 }, 1.65)
        .to('.cap-pts-0 .cap-pt', { yPercent: -125, opacity: 0, stagger: 0.03, duration: 0.55 }, 1.65)
        .to('.cap-word-1 .cap-char', { yPercent: 0, opacity: 1, stagger: 0.03, duration: 0.75, ease: 'power4.out' }, 2.05)
        .to('.cap-pts-1 .cap-pt', { yPercent: 0, opacity: 1, stagger: 0.035, duration: 0.6, ease: 'power4.out' }, 2.1);

      // Crimson full-screen fall block rises over 3D WEB (rec_143029 18.7s)
      tl.to('.torn-overlay', { yPercent: 0, duration: 1.15, ease: 'power3.inOut' }, 3.15)
        .fromTo('.torn-banner__silhouette', { y: -70, scale: 0.92 }, { y: 18, scale: 1.04, duration: 1.6, ease: 'power2.out' }, 3.25)
        // White-rimmed jagged torn paper edges slide inward to frame the quote banner (rec_143029 20.4s)
        .to('.torn-banner__edge--top', { yPercent: 0, duration: 0.85, ease: 'power3.out' }, 4.0)
        .to('.torn-banner__edge--bottom', { yPercent: 0, duration: 0.85, ease: 'power3.out' }, 4.0)
        // Quote lines reveal cleanly upward
        .to('.torn-line-inner', { yPercent: 0, stagger: 0.07, duration: 0.65, ease: 'power3.out' }, 4.25)
        // Hold briefly so user reads the exact quote comfortably
        .to({}, { duration: 0.55 });

      return () => tl.kill();
    });

    return () => mm.revert();
  }, []);

  const active = CAPABILITIES[activeIdx];

  return (
    <section id="skills" ref={sectionRef} className="capabilities-pin">
      {/* Animated crimson perspective wireframe box */}
      <svg
        className="capabilities__wireframe"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <rect className="wire-draw" x="60" y="60" width="1320" height="780" stroke="#990000" strokeWidth="1.2" />
        <line className="wire-draw" x1="60" y1="60" x2="1380" y2="840" stroke="#d60407" strokeWidth="0.9" />
        <line className="wire-draw" x1="1380" y1="60" x2="60" y2="840" stroke="#d60407" strokeWidth="0.9" />
        <line className="wire-draw" x1="720" y1="0" x2="720" y2="900" stroke="#990000" strokeWidth="0.8" />
        <line className="wire-draw" x1="0" y1="450" x2="1440" y2="450" stroke="#990000" strokeWidth="0.8" />
        <circle className="wire-draw" cx="720" cy="450" r="270" stroke="#d60407" strokeWidth="0.9" />
      </svg>

      {/* Large glowing crimson winged sigil behind LEGACY (rec_143029 3.4s -> 5.1s) */}
      <div className="cap-crest-hero" aria-hidden="true">
        <CircuitSigil className="cap-crest-hero__svg" />
      </div>

      {/* Floating mouse-driven 3D red-tinted preview card sitting right over/inside script */}
      <div className="capabilities__float-wrap" aria-hidden="true">
        <div ref={floatCardRef} className="capabilities__tilt-card capabilities__tilt-card--crimson">
          <img key={active.id} src={active.image} alt={active.label} />
        </div>
      </div>

      {/* Center Giant Ornate Ruthie Script Words: LEGACY -> 3D WEB */}
      <div className="capabilities__word-stage" aria-hidden="true">
        {CAPABILITIES.map((cap, idx) => (
          <div key={cap.id} className={`cap-word-slide cap-word-${idx}`}>
            {cap.scriptTitle.split('').map((ch, cIdx) => (
              <span key={cIdx} className="cap-char-mask">
                <span className="cap-char">{ch === ' ' ? '\u00A0' : ch}</span>
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Right-side exact capability points */}
      <div className="capabilities__points-stage">
        {CAPABILITIES.map((cap, idx) => (
          <div key={cap.id} className={`cap-pts cap-pts-${idx}`}>
            {cap.skills.map((s) => (
              <div key={s} className="cap-pt-mask">
                <div className="cap-pt">{s}</div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Mobile fallback */}
      <div className="capabilities__mobile-only">
        {CAPABILITIES.map((cap) => (
          <div key={cap.id} className="capabilities__mobile-card">
            <div className="capabilities__script">{cap.scriptTitle}</div>
            <p>{cap.tagline}</p>
            <div className="capabilities__skills">
              {cap.skills.map((s) => (
                <div key={s} className="capabilities__skill-chip">{s}</div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Crimson Fall Block -> Jagged White-Rimmed Torn-Paper Banner (exact rec_143029 18.7s–28.9s!) */}
      <div className="torn-overlay" data-red-band="true">
        <svg className="torn-banner__edge torn-banner__edge--top" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <polygon
            fill="#000000"
            points="0,0 1440,0 1440,78 1390,94 1330,68 1270,96 1210,72 1150,102 1090,68 1030,90 970,62 910,98 850,74 790,92 730,60 670,96 610,66 550,102 490,72 430,96 370,64 310,92 250,68 190,100 130,72 70,94 20,76 0,88"
          />
          <polyline
            fill="none"
            stroke="#f8f8f8"
            strokeWidth="8"
            points="0,88 20,76 70,94 130,72 190,100 250,68 310,92 370,64 430,96 490,72 550,102 610,66 670,96 730,60 790,92 850,74 910,98 970,62 1030,90 1090,68 1150,102 1210,72 1270,96 1330,68 1390,94 1440,78"
          />
        </svg>

        <div className="torn-banner__inner">
          <div className="torn-banner__left">
            <span className="torn-line-mask"><span className="torn-line-inner">The fall was</span></span>
            <span className="torn-line-mask"><span className="torn-line-inner">always</span></span>
            <span className="torn-line-mask">
              <span className="torn-line-inner">
                <span className="torn-banner__script">part</span> of the path.
              </span>
            </span>
          </div>

          <svg className="torn-banner__silhouette" viewBox="0 0 180 340" fill="#0c0000">
            <circle cx="90" cy="48" r="21" />
            <path d="M58 84C68 74 112 74 122 84L154 166L134 176L112 126L116 226L128 318L102 320L90 226L74 304L50 296L64 224L68 126L46 174L28 164Z" />
          </svg>

          <div className="torn-banner__right">
            <span className="torn-line-mask"><span className="torn-line-inner">And from that point,</span></span>
            <span className="torn-line-mask"><span className="torn-line-inner">everything began to</span></span>
            <span className="torn-line-mask"><span className="torn-line-inner">rebuild with intention.</span></span>
          </div>
        </div>

        <svg className="torn-banner__edge torn-banner__edge--bottom" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <polygon
            fill="#000000"
            points="0,120 1440,120 1440,42 1380,26 1320,54 1260,24 1200,50 1140,22 1080,52 1020,26 960,48 900,18 840,52 780,24 720,48 660,20 600,54 540,26 480,52 420,22 360,50 300,20 240,48 180,24 120,52 60,28 0,42"
          />
          <polyline
            fill="none"
            stroke="#f8f8f8"
            strokeWidth="8"
            points="0,42 60,28 120,52 180,24 240,48 300,20 360,50 420,22 480,52 540,26 600,54 660,20 720,48 780,24 840,52 900,18 960,48 1020,26 1080,52 1140,22 1200,50 1260,24 1320,54 1380,26 1440,42"
          />
        </svg>
      </div>
    </section>
  );
}
