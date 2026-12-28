import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { FluidCursor } from './components/FluidCursor';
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

  const handleDone = useCallback(() => {
    setLoaded(true);
    window.setTimeout(() => ScrollTrigger.refresh(), 120);
  }, []);

  // Silky Lenis inertia scrolling synced directly with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.25,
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

  // Generic section reveals + refresh after fonts/images settle
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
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

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      window.removeEventListener('load', onLoad);
      ctx.revert();
    };
  }, [loaded]);

  // Invert chrome ink to black over solid crimson #990000 stats & torn-paper bands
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

  const handleNavigate = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.2 });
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
      <FluidCursor />
      <div className="grain-overlay" aria-hidden="true" />

      <Chrome
        onNavigate={handleNavigate}
        onOpenContact={() => setContactOpen(true)}
        onRedBand={onRedBand}
      />

      <main>
        <HeroSection />
        <AboutAndStats />
        <CapabilitiesSection />
        <WorkShowcase onOpen3DModel={handleOpen3DModel} />
        <Lab3DSection activeModel={activeModel} onSelectModel={setActiveModel} />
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
