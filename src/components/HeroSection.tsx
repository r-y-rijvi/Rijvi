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
          yPercent: 14,
          scale: 1.06,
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
      {/* Upper-left concise bio directly beneath the 3D spinning white sigil */}
      <div className="hero__bio">
        <p>{PROFILE.heroBio}</p>
      </div>

      {/* Blazing pure-white giant uppercase marquee scrolling behind portrait */}
      <div ref={marqueeRef} className="hero__marquee" aria-hidden="true">
        <div className="hero__marquee-track">
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
        </div>
      </div>

      {/* Centered high-res generated crimson-rim portrait fused into obsidian/crimson ground */}
      <div ref={portraitRef} className="hero__portrait-stage">
        <img
          src="/assets/hero-portrait.webp"
          alt="Ragiv Yesar Rijvi"
          className="hero__portrait-img"
          loading="eager"
        />
      </div>

      {/* Bottom-right crisp 3-line role stack */}
      <div className="hero__roles" aria-label="Core roles">
        {PROFILE.roles.map((role) => (
          <span key={role}>{role}</span>
        ))}
      </div>

      {/* Accessible H1 for SEO/screen readers */}
      <h1 className="sr-only">{PROFILE.fullName} — CSE Undergraduate, Web &amp; IoT Developer, Robotics Builder</h1>
    </section>
  );
}
