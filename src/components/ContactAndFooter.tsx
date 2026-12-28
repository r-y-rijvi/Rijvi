import { useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Copy, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { CircuitSigil, SpikyRing } from './CircuitSigil';

gsap.registerPlugin(ScrollTrigger);

interface ContactAndFooterProps {
  contactOpen: boolean;
  onOpenContact: () => void;
  onCloseContact: () => void;
}

const CTA_LINE = 'EVERY GREAT STORY NEEDS A POWERFUL';

export function ContactAndFooter({
  contactOpen,
  onOpenContact,
  onCloseContact,
}: ContactAndFooterProps) {
  const ctaRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  // Explosive character-by-character rotateX(-90deg), y: 150, blur(4px) -> 0 (exact WM in ref_anim_1.txt!)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const chars = ctaRef.current?.querySelectorAll('.cta-char');
      if (chars?.length) {
        gsap.from(chars, {
          y: 140,
          opacity: 0,
          rotateX: -90,
          scale: 0.7,
          filter: 'blur(4px)',
          color: '#990000',
          duration: 0.9,
          stagger: 0.015,
          ease: 'expo.out',
          transformOrigin: '50% 100%',
          scrollTrigger: {
            trigger: ctaRef.current,
            start: 'top 72%',
            once: true,
          },
        });
      }
    }, ctaRef);
    return () => ctx.revert();
  }, []);

  // Contact Drawer clip-path slide-up (exact cM() in ref_anim_1.txt!)
  useEffect(() => {
    if (!contactOpen) return;
    document.body.style.overflow = 'hidden';
    const d = drawerRef.current;
    if (d) {
      gsap.fromTo(
        d,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power4.inOut' }
      );
      gsap.fromTo(
        d.querySelectorAll('.c-anim'),
        { y: 55, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.07, duration: 0.75, delay: 0.35, ease: 'power3.out' }
      );
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [contactOpen]);

  const handleClose = () => {
    const d = drawerRef.current;
    if (!d) {
      onCloseContact();
      return;
    }
    gsap.to(d, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.75,
      ease: 'power4.inOut',
      onComplete: onCloseContact,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
    const body = encodeURIComponent(`Name: ${name}\nPhone: ${phone}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 3800);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <section id="contact" ref={ctaRef} className="cta-section" aria-label="Contact call to action">
        <h2 className="cta-section__headline">
          {CTA_LINE.split(' ').map((word, wi) => (
            <span key={wi} className="cta-word">
              {word.split('').map((ch, ci) => (
                <span key={ci} className="cta-char">
                  {ch}
                </span>
              ))}
              &nbsp;
            </span>
          ))}
          <span className="cta-section__script cta-char">Ending.</span>
        </h2>

        <button
          type="button"
          className="cta-trigger"
          onClick={onOpenContact}
          aria-label="Open contact drawer"
        >
          <SpikyRing className="cta-trigger__ring" />
          <span className="cta-trigger__text">Let&apos;s Be Creative</span>
        </button>
      </section>

      <footer id="footer" className="footer">
        <div className="footer__sigil-wrap">
          <CircuitSigil />
        </div>

        <div className="footer__marquee" aria-hidden="true">
          <div className="footer__marquee-track">
            <span>It Was Always Going to Be This Way. &nbsp;</span>
            <span>It Was Always Going to Be This Way. &nbsp;</span>
            <span>It Was Always Going to Be This Way. &nbsp;</span>
            <span>It Was Always Going to Be This Way. &nbsp;</span>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2026 {PROFILE.fullName}</span>
          <div className="footer__links">
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <a href={PROFILE.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">GitHub</a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={PROFILE.codechefUrl} target="_blank" rel="noreferrer">CodeChef</a>
          </div>
        </div>
      </footer>

      {contactOpen && (
        <>
          <div className="backdrop-blur" onClick={handleClose} />
          <aside ref={drawerRef} className="contact-drawer" role="dialog" aria-modal="true" aria-label="Get in touch">
            <div>
              <div className="contact-drawer__top c-anim">
                <h3 className="contact-drawer__heading">
                  Get In
                  <span>Touch</span>
                </h3>
                <button
                  type="button"
                  className="circle-close"
                  onClick={handleClose}
                  aria-label="Close contact drawer"
                >
                  <X size={20} />
                </button>
              </div>

              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-field c-anim">
                  <label htmlFor="c-name">Your Good Name</label>
                  <input id="c-name" type="text" required placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="contact-field c-anim">
                  <label htmlFor="c-phone">Your Number</label>
                  <input id="c-phone" type="tel" placeholder="+880..." value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="contact-field c-anim">
                  <label htmlFor="c-email">Your Email</label>
                  <input id="c-email" type="email" required placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="contact-field c-anim">
                  <label htmlFor="c-msg">Please Type Your Concern Here</label>
                  <textarea id="c-msg" rows={3} required placeholder="Tell me about the project, robotics build, or opportunity..." value={message} onChange={(e) => setMessage(e.target.value)} />
                </div>

                <div className="contact-drawer__actions c-anim">
                  <button type="submit" className="contact-submit-circle">
                    {submitted ? 'Sent' : 'Submit'}
                  </button>
                  <div className="contact-direct">
                    <span>{PROFILE.email}</span>
                    <span>{PROFILE.phoneDisplay}</span>
                    <button type="button" className="contact-copy-btn" onClick={copyEmail}>
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? 'Copied' : 'Copy Email'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
