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
  { id: 'contact', label: 'CONTACT US' },
];

const WAVE_HEIGHTS = [
  5, 8, 12, 7, 15, 22, 11, 18, 25, 14, 9, 20, 27, 16, 10, 24, 19, 13, 28, 15, 11, 22, 14, 8, 17,
  21, 12, 6, 14, 10, 7, 4,
];

export function Chrome({ onNavigate, onOpenContact, onRedBand }: ChromeProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [scrolledHalf, setScrolledHalf] = useState(false);
  const audioRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolledHalf(window.scrollY > window.innerHeight * 1.4);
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
      {/* Top-Left Floating 3D-Rotating White Winged Sigil (NO box!) */}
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
      </a>

      {/* Top-Right Pure Floating Two-Column Minimal Navigation (NO box!) */}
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
          <a
            className="chrome-nav__link"
            href={PROFILE.instagramUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span className="chrome-nav__sans">INSTAGRAM</span>
            <span className="chrome-nav__script" aria-hidden="true">
              Instagram
            </span>
            <span className="chrome-nav__plus" aria-hidden="true">
              +
            </span>
          </a>
          <a
            className="chrome-nav__link"
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span className="chrome-nav__sans">GITHUB</span>
            <span className="chrome-nav__script" aria-hidden="true">
              GitHub
            </span>
            <span className="chrome-nav__plus" aria-hidden="true">
              +
            </span>
          </a>
          <a
            className="chrome-nav__link"
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span className="chrome-nav__sans">LINKEDIN</span>
            <span className="chrome-nav__script" aria-hidden="true">
              LinkedIn
            </span>
            <span className="chrome-nav__plus" aria-hidden="true">
              +
            </span>
          </a>
          <a
            className="chrome-nav__link"
            href={PROFILE.codechefUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span className="chrome-nav__sans">CODECHEF</span>
            <span className="chrome-nav__script" aria-hidden="true">
              CodeChef
            </span>
            <span className="chrome-nav__plus" aria-hidden="true">
              +
            </span>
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
          <a href={PROFILE.instagramUrl} target="_blank" rel="noreferrer">
            INSTAGRAM
          </a>
          <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
            GITHUB
          </a>
          <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">
            LINKEDIN
          </a>
          <a href={PROFILE.codechefUrl} target="_blank" rel="noreferrer">
            CODECHEF
          </a>
        </div>
      </div>

      {/* Bottom-Left Delicate 32-Bar Crimson Waveform Equalizer */}
      <button
        type="button"
        className={`sound-wave ${soundOn ? '' : 'is-off'}`}
        onClick={toggleSound}
        aria-label={soundOn ? 'Mute ambient drone' : 'Enable ambient drone'}
        title={soundOn ? 'Sound On' : 'Sound Off'}
      >
        {WAVE_HEIGHTS.map((h, i) => (
          <span
            key={i}
            className="sound-wave__bar"
            style={{
              height: `${h}px`,
              animationDelay: `${(i % 9) * 0.11}s`,
            }}
          />
        ))}
      </button>

      {/* Bottom-Right Floating Status Pill */}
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

      {/* Full-Width Bottom Fixed Black Ledger Bar (+ -> × on scroll) */}
      <div className="ledger-bar" aria-hidden="true">
        <span className={`ledger-bar__cross ${scrolledHalf ? 'is-x' : ''}`}>+</span>
        <span>TENSION</span>
        <span className={`ledger-bar__cross ${scrolledHalf ? 'is-x' : ''}`}>+</span>
        <span>IMMERSION</span>
        <span className={`ledger-bar__cross ${scrolledHalf ? 'is-x' : ''}`}>+</span>
        <span>IMPACT</span>
        <span className={`ledger-bar__cross ${scrolledHalf ? 'is-x' : ''}`}>+</span>
      </div>
    </div>
  );
}
