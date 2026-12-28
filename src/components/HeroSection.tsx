import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

/**
 * Original razor-sharp crimson cyber-thorn optic mask custom-mapped in the exact
 * 864×1152 coordinate space of hero-portrait.webp:
 *   viewer-left eye center  ≈ (454, 386) -> (0.525, 0.335)
 *   viewer-right eye center ≈ (566, 382) -> (0.655, 0.332)
 * Hollow apertures let both real eyes stare intensely through the crimson filigree.
 */
function HeroOpticMask() {
  return (
    <svg
      className="hero__mask-svg"
      viewBox="0 0 864 1152"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="maskCrimson" x1="330" y1="240" x2="660" y2="540" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff2229" />
          <stop offset="52%" stopColor="#d60407" />
          <stop offset="100%" stopColor="#7a0004" />
        </linearGradient>
        <filter id="maskGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#d60407" floodOpacity="0.65" />
        </filter>
        {/* Punch crystal-clear holes straight over both of Rijvi's pupils/eyes */}
        <mask id="eyeCutouts">
          <rect x="0" y="0" width="864" height="1152" fill="#ffffff" />
          <path d="M412 387 C430 364, 476 364, 492 387 C475 405, 430 405, 412 387 Z" fill="#000000" />
          <path d="M535 382 C550 362, 584 362, 598 382 C584 398, 550 398, 535 382 Z" fill="#000000" />
        </mask>
      </defs>

      <g filter="url(#maskGlow)" mask="url(#eyeCutouts)" fill="url(#maskCrimson)">
        {/* Central bridge filigree joining left and right frames */}
        <path d="M484 382 C498 370, 520 368, 540 378 L536 394 C518 384, 498 386, 484 396 Z" />
        <path d="M506 376 L512 316 L516 376 Z" />
        <path d="M504 388 L508 424 L514 388 Z" />

        {/* Left eye gothic wing frame + sweeping brow antlers & cheek thorns */}
        <path d="M398 386 C418 346, 476 346, 502 382 C480 416, 422 418, 398 386 Z M414 386 C432 364, 474 364, 490 385 C474 402, 432 403, 414 386 Z" />
        {/* Dramatic upward sweeping brow spikes (left) */}
        <path d="M440 356 C414 316, 398 272, 386 226 C408 262, 424 298, 452 346 Z" />
        <path d="M418 362 C382 328, 354 292, 330 250 C366 286, 396 318, 430 352 Z" />
        <path d="M466 354 C458 312, 458 274, 464 238 C468 278, 472 314, 482 356 Z" />
        {/* Sharp lateral temple wing barbs (left) */}
        <path d="M402 378 C362 358, 326 334, 290 302 C332 324, 368 346, 410 368 Z" />
        <path d="M400 392 C360 392, 324 386, 286 374 C328 378, 366 382, 404 384 Z" />
        {/* Cheekbone descending flame tendrils (left) */}
        <path d="M418 408 C398 446, 378 486, 354 532 C384 494, 408 456, 432 414 Z" />
        <path d="M444 410 C434 462, 434 510, 444 558 C446 510, 452 462, 462 410 Z" />
        <path d="M468 406 C474 446, 486 482, 502 518 C494 478, 486 442, 478 402 Z" />

        {/* Right eye wing frame (foreshortened cleanly for 3/4 portrait angle!) */}
        <path d="M526 378 C544 344, 592 344, 610 378 C592 410, 544 412, 526 378 Z M538 380 C552 362, 584 362, 596 380 C584 396, 552 396, 538 380 Z" />
        {/* Upward brow horns (right) */}
        <path d="M556 352 C568 310, 582 268, 596 226 C588 268, 578 310, 568 352 Z" />
        <path d="M580 356 C606 320, 628 282, 650 242 C628 288, 608 324, 588 362 Z" />
        {/* Lateral wing sweeping past crimson rim light (right) */}
        <path d="M604 370 C640 344, 672 318, 704 286 C672 326, 642 356, 608 382 Z" />
        <path d="M606 384 C638 380, 668 370, 696 356 C666 376, 636 388, 606 392 Z" />
        {/* Descending cheek tendrils (right) */}
        <path d="M588 402 C606 438, 626 474, 650 512 C622 478, 598 444, 580 408 Z" />
        <path d="M564 406 C568 454, 566 498, 558 542 C556 498, 554 454, 552 406 Z" />
      </g>

      {/* Delicate scarlet inner hairline accents framing the eyes */}
      <g mask="url(#eyeCutouts)" stroke="#ff6b6b" strokeWidth="1.2" strokeOpacity="0.65" fill="none">
        <path d="M352 296 C388 332, 420 358, 456 364" />
        <path d="M652 288 C622 324, 592 352, 564 360" />
        <path d="M380 486 C406 446, 426 420, 448 408" />
        <path d="M624 474 C604 438, 586 416, 568 404" />
      </g>
    </svg>
  );
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const maskWrapRef = useRef<HTMLDivElement | null>(null);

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
      // Gentle dramatic entrance & breathing glow on the optic mask
      if (maskWrapRef.current) {
        gsap.fromTo(
          maskWrapRef.current,
          { opacity: 0, scale: 1.08 },
          { opacity: 1, scale: 1, duration: 1.4, delay: 0.35, ease: 'power3.out' }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="home" ref={sectionRef} className="hero">
      <div className="hero__bio">
        <p>{PROFILE.heroBio}</p>
      </div>

      {/* Pure-white marquee scrolling BEHIND portrait & mask */}
      <div ref={marqueeRef} className="hero__marquee" aria-hidden="true">
        <div className="hero__marquee-track">
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
          <span>IT WAS ALWAYS GOING TO BE THIS WAY. &nbsp; </span>
        </div>
      </div>

      {/* Locked 3:4 portrait frame keeps the crimson optic mask aligned to Rijvi's real eyes at every viewport */}
      <div ref={portraitRef} className="hero__portrait-stage">
        <div className="hero__portrait-aspect">
          <img
            src="/assets/hero-portrait.webp"
            alt="Ragiv Yesar Rijvi"
            className="hero__portrait-img"
            loading="eager"
          />
          <div ref={maskWrapRef} className="hero__mask-layer">
            <HeroOpticMask />
          </div>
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
