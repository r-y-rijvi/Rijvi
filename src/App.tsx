import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AmbientCanvas } from './components/AmbientCanvas';
import { Preloader } from './components/Preloader';
import { Chrome } from './components/Chrome';
import { HeroSection } from './components/HeroSection';
import { AboutAndStats } from './components/AboutAndStats';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { Lab3DSection } from './components/Lab3DSection';
import { WorkShowcase } from './components/WorkShowcase';
import { JourneySection } from './components/JourneySection';
import { PhotoJournalSection } from './components/PhotoJournalSection';
import { RecognitionsSection } from './components/RecognitionsSection';
import { ContactAndFooter } from './components/ContactAndFooter';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [onRedBand, setOnRedBand] = useState(false);
  const [activeModel, setActiveModel] = useState<'lfr' | 'city'>('lfr');

  const lenisRef = useRef<Lenis | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  const handleDone = useCallback(() => {
    setLoaded(true);
  }, []);

  // Smooth scrolling via Lenis + ScrollTrigger sync
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const rafFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Scroll-reveal choreography
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    });

    return () => ctx.revert();
  }, [loaded]);

  // Invert chrome ink to black only when over the solid crimson #990000 stats band
  useEffect(() => {
    const checkBand = () => {
      const redEls = document.querySelectorAll<HTMLElement>('[data-red-band="true"]');
      let hit = false;
      redEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 72 && rect.bottom >= 72) hit = true;
      });
      setOnRedBand(hit);
    };

    checkBand();
    window.addEventListener('scroll', checkBand, { passive: true });
    window.addEventListener('resize', checkBand);
    return () => {
      window.removeEventListener('scroll', checkBand);
      window.removeEventListener('resize', checkBand);
    };
  }, []);

  // Custom sharp crimson arrow cursor matching meermohsin.me
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;

    document.body.classList.add('has-custom-cursor');
    const cursor = cursorRef.current;
    if (!cursor) return;

    let raf = 0;
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { x: pos.x, y: pos.y };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const interactive = Boolean(el?.closest('a, button, input, textarea, [role="button"]'));
      const onRed = Boolean(el?.closest('[data-red-band="true"], .contact-drawer, .preloader'));
      cursor.classList.toggle('is-hover', interactive);
      cursor.classList.toggle('is-on-red', onRed);
    };

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.28;
      pos.y += (target.y - pos.y) * 0.28;
      cursor.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  const handleNavigate = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpen3DModel = (tab: 'lfr' | 'city') => {
    setActiveModel(tab);
    handleNavigate('lab');
  };

  return (
    <>
      {!loaded && <Preloader onDone={handleDone} />}
      <AmbientCanvas />
      <div className="grain-overlay" aria-hidden="true" />
      <div ref={cursorRef} className="custom-cursor" aria-hidden="true">
        <svg className="custom-cursor__arrow" viewBox="0 0 28 28" fill="currentColor">
          <path d="M3 2L24 11L13.5 14L10.5 24.5L3 2Z" />
        </svg>
      </div>

      <Chrome
        onNavigate={handleNavigate}
        onOpenContact={() => setContactOpen(true)}
        onRedBand={onRedBand}
      />

      <main>
        <HeroSection />
        <AboutAndStats />
        <CapabilitiesSection />
        <Lab3DSection activeModel={activeModel} onSelectModel={setActiveModel} />
        <WorkShowcase onOpen3DModel={handleOpen3DModel} />
        <JourneySection />
        <PhotoJournalSection />
        <RecognitionsSection />
        <ContactAndFooter
          contactOpen={contactOpen}
          onOpenContact={() => setContactOpen(true)}
          onCloseContact={() => setContactOpen(false)}
        />
      </main>
    </>
  );
}
