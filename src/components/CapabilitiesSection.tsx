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

  // Mouse-following 3D tilted red preview card on PC; gentle floating tilt on mobile touch
  useEffect(() => {
    const el = floatCardRef.current;
    if (!el) return;

    if (window.innerWidth <= 860) {
      let t = 0;
      const mobileTicker = () => {
        t += 0.022;
        gsap.set(el, {
          x: Math.sin(t * 0.9) * 14,
          y: Math.cos(t * 1.1) * 9,
          rotationX: Math.sin(t * 0.8) * 12,
          rotationY: Math.cos(t * 0.7) * 18,
          transformPerspective: 900,
          transformOrigin: 'center center',
          force3D: true,
        });
      };
      gsap.ticker.add(mobileTicker);
      return () => gsap.ticker.remove(mobileTicker);
    }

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

  // Pinned ScrollTrigger choreography matching rec_143029 frame-by-frame (desktop & mobile!)
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    const buildTimeline = (isMobile: boolean) => {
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
          end: isMobile ? '+=340%' : '+=460%',
          pin: true,
          scrub: isMobile ? 0.45 : 0.65,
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
      tl.to('.cap-crest-hero', { scale: isMobile ? 0.65 : 0.55, y: isMobile ? -110 : -155, opacity: 0.32, duration: 1.2, ease: 'power2.inOut' }, 0.3);

      // Transition LEGACY -> 3D WEB (rec_143029 10.2s–17.0s)
      tl.to('.cap-word-0 .cap-char', { yPercent: -125, opacity: 0, stagger: 0.025, duration: 0.65 }, 1.65)
        .to('.cap-pts-0 .cap-pt', { yPercent: -125, opacity: 0, stagger: 0.03, duration: 0.55 }, 1.65)
        .to('.cap-word-1 .cap-char', { yPercent: 0, opacity: 1, stagger: 0.03, duration: 0.75, ease: 'power4.out' }, 2.05)
        .to('.cap-pts-1 .cap-pt', { yPercent: 0, opacity: 1, stagger: 0.035, duration: 0.6, ease: 'power4.out' }, 2.1);

      // Crimson full-screen fall block rises over 3D WEB (rec_143029 18.7s)
      tl.to('.torn-overlay', { yPercent: 0, duration: 1.15, ease: 'power3.inOut' }, 3.15)
        .fromTo('.torn-banner__silhouette', { y: isMobile ? -30 : -70, scale: 0.92 }, { y: isMobile ? 4 : 18, scale: 1.04, duration: 1.6, ease: 'power2.out' }, 3.25)
        // White-rimmed jagged torn paper edges slide inward to frame the quote banner (rec_143029 20.4s)
        .to('.torn-banner__edge--top', { yPercent: 0, duration: 0.85, ease: 'power3.out' }, 4.0)
        .to('.torn-banner__edge--bottom', { yPercent: 0, duration: 0.85, ease: 'power3.out' }, 4.0)
        // Quote lines reveal cleanly upward
        .to('.torn-line-inner', { yPercent: 0, stagger: 0.07, duration: 0.65, ease: 'power3.out' }, 4.25)
        // Hold briefly so user reads the exact quote comfortably
        .to({}, { duration: 0.55 });

      return () => tl.kill();
    };

    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => buildTimeline(false));
    mm.add('(max-width: 860px)', () => buildTimeline(true));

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

      {/* Fullscreen Crimson Fall Block -> Photorealistic White-Rimmed Torn-Paper Banner */}
      <div className="torn-overlay" data-red-band="true">
        <img
          src="/assets/torn-edge-top.png"
          alt=""
          className="torn-banner__edge torn-banner__edge--top torn-banner__edge-img"
          aria-hidden="true"
        />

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

          <img
            src="/assets/falling-silhouette.png"
            alt=""
            className="torn-banner__silhouette torn-banner__silhouette-img"
            aria-hidden="true"
          />

          <div className="torn-banner__right">
            <span className="torn-line-mask"><span className="torn-line-inner">And from that point,</span></span>
            <span className="torn-line-mask"><span className="torn-line-inner">everything began to</span></span>
            <span className="torn-line-mask"><span className="torn-line-inner">rebuild with intention.</span></span>
          </div>
        </div>

        <img
          src="/assets/torn-edge-bottom.png"
          alt=""
          className="torn-banner__edge torn-banner__edge--bottom torn-banner__edge-img"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
