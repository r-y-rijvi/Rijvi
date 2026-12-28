import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const marqueeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (portraitRef.current) {
        gsap.to(portraitRef.current, {
          yPercent: 12,
          scale: 1.05,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
      if (marqueeRef.current) {
        gsap.to(marqueeRef.current, {
          xPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="home" ref={sectionRef} className="hero">
      <div className="hero__bio">
        <p>{PROFILE.heroBio}</p>
      </div>

      {/* Pure-white marquee scrolling BEHIND portrait */}
      <div ref={marqueeRef} className="hero__marquee" aria-hidden="true">
        <div className="hero__marquee-track">
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
        </div>
      </div>

      {/* Clean unmasked generated crimson-rim portrait */}
      <div ref={portraitRef} className="hero__portrait-stage">
        <div className="hero__portrait-aspect">
          <img
            src="/assets/hero-portrait.webp"
            alt="Ragiv Yesar Rijvi"
            className="hero__portrait-img"
            loading="eager"
          />
        </div>
      </div>

      <div className="hero__roles" aria-label="Core roles">
        {PROFILE.roles.map((role) => (
          <span key={role}>{role}</span>
        ))}
      </div>

      <h1 className="sr-only">
        {PROFILE.fullName} — 3D Web Developer, Problem Solver, Robotics &amp; IoT Builder
      </h1>
    </section>
  );
}
