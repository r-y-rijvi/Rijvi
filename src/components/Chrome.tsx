import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { CircuitSigil } from './CircuitSigil';

interface ChromeProps {
  onNavigate: (id: string) => void;
  onOpenContact: () => void;
  onRedBand: boolean;
}

const NAV_ITEMS = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'work', label: 'WORK' },
  { id: 'lab', label: '3D LAB' },
  { id: 'journal', label: 'JOURNAL' },
  { id: 'contact', label: 'CONTACT US' },
];

const WAVE_HEIGHTS = [
  5, 8, 12, 7, 15, 22, 11, 18, 25, 14, 9, 20, 27, 16, 10, 24, 19, 13, 28, 15, 11, 22, 14, 8, 17,
  21, 12, 6, 14, 10, 7, 4,
];

export function Chrome({ onNavigate, onOpenContact, onRedBand }: ChromeProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [crossRot, setCrossRot] = useState(0);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const sigilTweenRef = useRef<gsap.core.Tween | null>(null);
  const sigilElRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLAnchorElement | null>(null);
  const lastScrollRef = useRef(0);

  // Continuous 3D Y-axis spinning sigil that accelerates 6× on hover (exact ref_anim_1.txt!)
  useEffect(() => {
    if (!sigilElRef.current) return;
    sigilTweenRef.current = gsap.to(sigilElRef.current, {
      rotationY: '+=360',
      duration: 8,
      ease: 'none',
      repeat: -1,
      transformPerspective: 600,
    });
    return () => {
      sigilTweenRef.current?.kill();
    };
  }, []);

  // Scroll-coupled ledger '+' rotation + auto-hide floating cta-connect pill on scroll down
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setCrossRot(y * 0.28);
      const pill = ctaRef.current;
      if (pill) {
        if (y > lastScrollRef.current && y > 120) {
          gsap.to(pill, { x: '240%', duration: 0.45, ease: 'power3.out', overwrite: true });
        } else {
          gsap.to(pill, { x: '0%', duration: 0.45, ease: 'power3.out', overwrite: true });
        }
      }
      lastScrollRef.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Magnetic pull on floating ONLINE / Let's Connect pill (elastic.out spring back!)
  const onCtaMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = ctaRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2;
    const dy = e.clientY - r.top - r.height / 2;
    gsap.to(el, { x: dx * 0.22, y: dy * 0.22, duration: 0.35, ease: 'power3.out' });
  };
  const onCtaLeave = () => {
    const el = ctaRef.current;
    if (!el) return;
    gsap.to(el, { x: 0, y: 0, duration: 0.85, ease: 'elastic.out(1, 0.4)' });
  };

  const toggleSound = () => {
    if (!soundOn) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioRef.current) {
          const ctx = new AudioCtx();
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc1.type = 'sawtooth';
          osc2.type = 'sine';
          osc1.frequency.value = 55;
          osc2.frequency.value = 82.41;
          filter.type = 'lowpass';
          filter.frequency.value = 210;
          gain.gain.value = 0;
          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc1.start();
          osc2.start();
          audioRef.current = { ctx, gain };
        }
        const { ctx, gain } = audioRef.current;
        if (ctx.state === 'suspended') ctx.resume();
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.024, ctx.currentTime + 0.6);
        setSoundOn(true);
      } catch {
        setSoundOn(false);
      }
    } else if (audioRef.current) {
      const { ctx, gain } = audioRef.current;
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35);
      setSoundOn(false);
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.ctx.close().catch(() => {});
    };
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    if (id === 'contact') {
      onOpenContact();
      return;
    }
    onNavigate(id);
  };

  return (
    <div className={onRedBand ? 'chrome-on-red' : ''}>
      {/* Top-Left 3D Spinning Winged Sigil (accelerates 6× on hover!) */}
      <a
        href="#home"
        className="chrome-brand"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('home');
        }}
        onMouseEnter={() => {
          if (sigilTweenRef.current) {
            gsap.to(sigilTweenRef.current, { timeScale: 6, duration: 0.4, ease: 'power3.out' });
          }
        }}
        onMouseLeave={() => {
          if (sigilTweenRef.current) {
            gsap.to(sigilTweenRef.current, { timeScale: 1, duration: 1.2, ease: 'power3.out' });
          }
        }}
        aria-label="Back to top"
      >
        <div ref={sigilElRef} className="chrome-brand__spinner">
          <CircuitSigil className="chrome-brand__sigil" />
        </div>
      </a>

      {/* Top-Right Pure Floating Two-Column Minimal Navigation */}
      <nav className="chrome-nav" aria-label="Primary navigation">
        <div className="chrome-nav__col">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chrome-nav__link"
              onClick={() => handleNavClick(item.id)}
            >
              <span className="chrome-nav__sans">{item.label}</span>
              <span className="chrome-nav__script" aria-hidden="true">
                {item.label}
              </span>
              <span className="chrome-nav__plus" aria-hidden="true">
                +
              </span>
            </button>
          ))}
        </div>
        <div className="chrome-nav__col">
          <a className="chrome-nav__link" href={PROFILE.instagramUrl} target="_blank" rel="noreferrer">
            <span className="chrome-nav__sans">INSTAGRAM</span>
            <span className="chrome-nav__script" aria-hidden="true">Instagram</span>
            <span className="chrome-nav__plus" aria-hidden="true">+</span>
          </a>
          <a className="chrome-nav__link" href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
            <span className="chrome-nav__sans">GITHUB</span>
            <span className="chrome-nav__script" aria-hidden="true">GitHub</span>
            <span className="chrome-nav__plus" aria-hidden="true">+</span>
          </a>
          <a className="chrome-nav__link" href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">
            <span className="chrome-nav__sans">LINKEDIN</span>
            <span className="chrome-nav__script" aria-hidden="true">LinkedIn</span>
            <span className="chrome-nav__plus" aria-hidden="true">+</span>
          </a>
          <a className="chrome-nav__link" href={PROFILE.codechefUrl} target="_blank" rel="noreferrer">
            <span className="chrome-nav__sans">CODECHEF</span>
            <span className="chrome-nav__script" aria-hidden="true">CodeChef</span>
            <span className="chrome-nav__plus" aria-hidden="true">+</span>
          </a>
        </div>
      </nav>

      {/* Mobile Nav Toggle */}
      <button
        type="button"
        className="mobile-menu-btn"
        aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
        onClick={() => setMobileOpen((v) => !v)}
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      <div className={`mobile-menu-panel ${mobileOpen ? 'is-open' : ''}`} aria-hidden={!mobileOpen}>
        {NAV_ITEMS.map((item) => (
          <button key={item.id} type="button" onClick={() => handleNavClick(item.id)}>
            {item.label}
          </button>
        ))}
        <div className="mobile-menu-socials">
          <a href={PROFILE.instagramUrl} target="_blank" rel="noreferrer">INSTAGRAM</a>
          <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">GITHUB</a>
          <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">LINKEDIN</a>
          <a href={PROFILE.codechefUrl} target="_blank" rel="noreferrer">CODECHEF</a>
        </div>
      </div>

      {/* Bottom-Left Delicate 32-Bar Crimson Audio Waveform */}
      <button
        type="button"
        className={`sound-wave ${soundOn ? '' : 'is-off'}`}
        onClick={toggleSound}
        aria-label={soundOn ? 'Mute ambient drone' : 'Enable ambient drone'}
      >
        {WAVE_HEIGHTS.map((h, i) => (
          <span
            key={i}
            className="sound-wave__bar"
            style={{ height: `${h}px`, animationDelay: `${(i % 9) * 0.11}s` }}
          />
        ))}
      </button>

      {/* Bottom-Right Magnetic Auto-Hiding Status Pill */}
      <a
        ref={ctaRef}
        href={PROFILE.whatsappUrl}
        target="_blank"
        rel="noreferrer"
        className="cta-connect"
        onMouseMove={onCtaMove}
        onMouseLeave={onCtaLeave}
        aria-label="Connect with Rijvi on WhatsApp"
      >
        <span className="cta-connect__avatar">
          <img src="/assets/avatar-portrait.webp" alt="Ragiv Yesar Rijvi" />
        </span>
        <span className="cta-connect__meta">
          <span className="cta-connect__status">
            <span className="cta-connect__dot" />
            Online
          </span>
          <span className="cta-connect__label">Let&apos;s Connect</span>
        </span>
      </a>

      {/* Bottom Fixed Ledger Bar (smooth scroll-linked '+' rotation!) */}
      <div className="ledger-bar" aria-hidden="true">
        <span className="ledger-bar__cross" style={{ transform: `rotate(${crossRot}deg)` }}>+</span>
        <span>TENSION</span>
        <span className="ledger-bar__cross" style={{ transform: `rotate(${-crossRot}deg)` }}>+</span>
        <span>IMMERSION</span>
        <span className="ledger-bar__cross" style={{ transform: `rotate(${crossRot}deg)` }}>+</span>
        <span>IMPACT</span>
        <span className="ledger-bar__cross" style={{ transform: `rotate(${-crossRot}deg)` }}>+</span>
      </div>
    </div>
  );
}
