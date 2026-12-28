import { useEffect, useRef, useState } from 'react';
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
  { id: 'lab', label: '3D LAB' },
  { id: 'work', label: 'WORK' },
  { id: 'journal', label: 'JOURNAL' },
  { id: 'contact', label: 'CONTACT' },
];

export function Chrome({ onNavigate, onOpenContact, onRedBand }: ChromeProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [crossRotation, setCrossRotation] = useState(0);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setCrossRotation((window.scrollY * 0.16) % 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      if (audioRef.current) {
        audioRef.current.ctx.close().catch(() => {});
      }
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
      {/* Top-Left Sharp Cybersigilism Brand Emblem */}
      <a
        href="#home"
        className="chrome-brand"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('home');
        }}
        aria-label="Back to top"
      >
        <CircuitSigil className="chrome-brand__sigil" />
        <span className="chrome-brand__label">{PROFILE.shortName}</span>
      </a>

      {/* Top-Right Two-Column Minimal Navigation */}
      <nav className="chrome-nav" aria-label="Primary navigation">
        <div className="chrome-nav__col">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chrome-nav__link"
              onClick={() => handleNavClick(item.id)}
            >
              <span className="chrome-nav__plus">+</span>
              {item.label}
            </button>
          ))}
        </div>
        <div className="chrome-nav__col">
          <a
            className="chrome-nav__link"
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span className="chrome-nav__plus">+</span>
            GITHUB
          </a>
          <a
            className="chrome-nav__link"
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span className="chrome-nav__plus">+</span>
            LINKEDIN
          </a>
          <a
            className="chrome-nav__link"
            href={PROFILE.codechefUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span className="chrome-nav__plus">+</span>
            CODECHEF
          </a>
          <a className="chrome-nav__link" href={`mailto:${PROFILE.email}`}>
            <span className="chrome-nav__plus">+</span>
            EMAIL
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
          <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
            GITHUB
          </a>
          <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">
            LINKEDIN
          </a>
          <a href={PROFILE.codechefUrl} target="_blank" rel="noreferrer">
            CODECHEF
          </a>
          <a href={`mailto:${PROFILE.email}`}>EMAIL</a>
        </div>
      </div>

      {/* Bottom-Left Equalizer Sound Wave */}
      <button
        type="button"
        className={`sound-wave ${soundOn ? '' : 'is-off'}`}
        onClick={toggleSound}
        aria-label={soundOn ? 'Mute ambient drone' : 'Enable ambient drone'}
        title={soundOn ? 'Sound On' : 'Sound Off'}
      >
        <span className="sound-wave__bar" />
        <span className="sound-wave__bar" />
        <span className="sound-wave__bar" />
        <span className="sound-wave__bar" />
        <span className="sound-wave__bar" />
      </button>

      {/* Bottom-Right Floating Status Pill with GENERATED avatar (no real photo!) */}
      <a
        href={PROFILE.whatsappUrl}
        target="_blank"
        rel="noreferrer"
        className="cta-connect"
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

      {/* Bottom Fixed Ledger Ruler */}
      <div className="ledger-bar" aria-hidden="true">
        <span className="ledger-bar__cross" style={{ transform: `rotate(${crossRotation}deg)` }}>
          +
        </span>
        <span>TENSION</span>
        <span className="ledger-bar__cross" style={{ transform: `rotate(${-crossRotation}deg)` }}>
          +
        </span>
        <span>IMMERSION</span>
        <span className="ledger-bar__cross" style={{ transform: `rotate(${crossRotation}deg)` }}>
          +
        </span>
        <span>IMPACT</span>
        <span className="ledger-bar__cross" style={{ transform: `rotate(${-crossRotation}deg)` }}>
          +
        </span>
      </div>
    </div>
  );
}
