import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAPABILITIES } from '../data/portfolio';
import { CircuitSigil } from './CircuitSigil';

gsap.registerPlugin(ScrollTrigger);

export function CapabilitiesSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const floatCardRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  // Mouse-following 3D perspective preview card (exact uM ticker in ref_anim_1.txt!)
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
      rx += (tx - rx) * 0.085;
      ry += (ty - ry) * 0.085;
      const ox = ((rx / window.innerWidth) - 0.5) * 44;
      const oy = ((ry / window.innerHeight) - 0.5) * 28;
      const rotY = gsap.utils.mapRange(0, window.innerWidth, -24, 24, rx);
      const rotX = gsap.utils.mapRange(0, window.innerHeight, 16, -16, ry);
      gsap.set(el, {
        x: ox,
        y: oy,
        rotationY: rotY,
        rotationX: rotX,
        transformPerspective: 1200,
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

  // Pinned ScrollTrigger choreography: wireframe SVG stroke-draw -> ROBOTICS -> 3D WEB -> LEGACY -> Torn-paper banner expansion!
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      // Measure & hide all wireframe SVG paths so they draw in on scroll
      const lines = sec.querySelectorAll<SVGGeometryElement>('.wire-draw');
      lines.forEach((line) => {
        if (typeof line.getTotalLength === 'function') {
          const len = line.getTotalLength();
          gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        }
      });

      const titleGroups = sec.querySelectorAll<HTMLElement>('.cap-word-slide');
      titleGroups.forEach((g, i) => {
        const chars = g.querySelectorAll('.cap-char');
        const pts = sec.querySelectorAll(`.cap-pts-${i} .cap-pt`);
        gsap.set(chars, { yPercent: i === 0 ? 0 : 125, opacity: i === 0 ? 1 : 0 });
        gsap.set(pts, { yPercent: i === 0 ? 0 : 125, opacity: i === 0 ? 1 : 0 });
      });

      const banner = sec.querySelector('.torn-overlay');
      const sil = sec.querySelector('.torn-banner__silhouette');
      const banLines = sec.querySelectorAll('.torn-line-inner');
      gsap.set(banner, { yPercent: 100 });
      gsap.set(banLines, { yPercent: 120 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec,
          start: 'top top',
          end: '+=460%',
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = p < 0.28 ? 0 : p < 0.56 ? 1 : 2;
            setActiveIdx((cur) => (cur !== idx ? idx : cur));
          },
        },
      });

      // Step 0: Draw red perspective wireframe lines progressively
      tl.to(lines, { strokeDashoffset: 0, duration: 1.6, stagger: 0.08, ease: 'none' }, 0);

      // Step 1: Slide ROBOTICS out -> 3D WEB in
      tl.to('.cap-word-0 .cap-char', { yPercent: -125, opacity: 0, stagger: 0.025, duration: 0.7 }, 1.2)
        .to('.cap-pts-0 .cap-pt', { yPercent: -125, opacity: 0, stagger: 0.03, duration: 0.5 }, 1.2)
        .to('.cap-word-1 .cap-char', { yPercent: 0, opacity: 1, stagger: 0.03, duration: 0.8, ease: 'power4.out' }, 1.55)
        .to('.cap-pts-1 .cap-pt', { yPercent: 0, opacity: 1, stagger: 0.035, duration: 0.6, ease: 'power4.out' }, 1.6);

      // Step 2: Slide 3D WEB out -> LEGACY in
      tl.to('.cap-word-1 .cap-char', { yPercent: -125, opacity: 0, stagger: 0.025, duration: 0.7 }, 2.75)
        .to('.cap-pts-1 .cap-pt', { yPercent: -125, opacity: 0, stagger: 0.03, duration: 0.5 }, 2.75)
        .to('.cap-word-2 .cap-char', { yPercent: 0, opacity: 1, stagger: 0.03, duration: 0.8, ease: 'power4.out' }, 3.1)
        .to('.cap-pts-2 .cap-pt', { yPercent: 0, opacity: 1, stagger: 0.035, duration: 0.6, ease: 'power4.out' }, 3.15);

      // Step 3: Torn-paper crimson banner rises full-screen from bottom with rising silhouette & masked quote
      tl.to(banner, { yPercent: 0, duration: 1.35, ease: 'power3.inOut' }, 4.1)
        .fromTo(sil, { y: 80 }, { y: -20, duration: 1.2, ease: 'power2.out' }, 4.25)
        .to(banLines, { yPercent: 0, stagger: 0.08, duration: 0.75, ease: 'power3.out' }, 4.65);

      return () => {
        tl.kill();
      };
    });

    return () => mm.revert();
  }, []);

  const active = CAPABILITIES[activeIdx];

  return (
    <section id="skills" ref={sectionRef} className="capabilities-pin">
      {/* Animated red perspective wireframe box (draws itself on scroll!) */}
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
        <circle className="wire-draw" cx="720" cy="450" r="260" stroke="#d60407" strokeWidth="0.9" />
      </svg>

      {/* Top crest emblem */}
      <div className="capabilities__crest-fixed">
        <CircuitSigil className="capabilities__crest-sigil" />
        <span>Core Capabilities · Scroll to Transform</span>
      </div>

      {/* Center Giant Masked Ruthie Words (ROBOTICS -> 3D WEB -> LEGACY) */}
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

      {/* Floating mouse-driven 3D tilted hardware preview card peeking inside the script */}
      <div className="capabilities__float-wrap" aria-hidden="true">
        <div ref={floatCardRef} className="capabilities__tilt-card">
          <img key={active.id} src={active.image} alt={active.label} />
        </div>
      </div>

      {/* Right-side vertical masked capability list */}
      <div className="capabilities__points-stage">
        {CAPABILITIES.map((cap, idx) => (
          <div key={cap.id} className={`cap-pts cap-pts-${idx}`}>
            <div className="cap-pt-mask">
              <div className="cap-pt cap-pt--heading">{cap.label}</div>
            </div>
            {cap.skills.map((s) => (
              <div key={s} className="cap-pt-mask">
                <div className="cap-pt">{s}</div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Mobile fallback simple selector */}
      <div className="capabilities__mobile-only">
        {CAPABILITIES.map((cap) => (
          <div key={cap.id} className="capabilities__mobile-card">
            <div className="capabilities__script">{cap.scriptTitle}</div>
            <h3>{cap.label}</h3>
            <p>{cap.tagline}</p>
            <div className="capabilities__skills">
              {cap.skills.map((s) => (
                <div key={s} className="capabilities__skill-chip">{s}</div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen rising jagged white-rimmed Torn-Paper Crimson Banner (seq_services.jpg 46.0s!) */}
      <div className="torn-overlay" data-red-band="true">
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
            <span className="torn-line-mask"><span className="torn-line-inner">The build was</span></span>
            <span className="torn-line-mask"><span className="torn-line-inner">always</span></span>
            <span className="torn-line-mask">
              <span className="torn-line-inner">
                <span className="torn-banner__script">part</span> of the path.
              </span>
            </span>
          </div>

          <svg className="torn-banner__silhouette" viewBox="0 0 180 340" fill="#090000">
            <circle cx="90" cy="48" r="22" />
            <path d="M58 84C68 74 112 74 122 84L148 164L130 172L112 122L118 228L124 316L98 318L90 226L80 318L54 314L62 228L68 122L50 172L32 164Z" />
          </svg>

          <div className="torn-banner__right">
            <span className="torn-line-mask"><span className="torn-line-inner">And from that point,</span></span>
            <span className="torn-line-mask"><span className="torn-line-inner">every system began to</span></span>
            <span className="torn-line-mask"><span className="torn-line-inner">rebuild with intention.</span></span>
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
      </div>
    </section>
  );
}
