import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { CircuitSigil, SpikyRing } from './CircuitSigil';

interface ContactAndFooterProps {
  contactOpen: boolean;
  onOpenContact: () => void;
  onCloseContact: () => void;
}

export function ContactAndFooter({
  contactOpen,
  onOpenContact,
  onCloseContact,
}: ContactAndFooterProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseContact();
    };
    if (contactOpen) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [contactOpen, onCloseContact]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
    const body = encodeURIComponent(
      `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\n\n${message}`
    );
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
      <section id="contact" className="cta-section" aria-label="Contact call to action">
        <h2 className="cta-section__headline reveal-up">
          Every Great Story Needs A Powerful
          <span>Ending.</span>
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
            <span>It Was Always Going to Be This Way.</span>
            <span>It Was Always Going to Be This Way.</span>
            <span>It Was Always Going to Be This Way.</span>
            <span>It Was Always Going to Be This Way.</span>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2026 {PROFILE.fullName}</span>
          <div className="footer__links">
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <a href={PROFILE.instagramUrl} target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={PROFILE.codechefUrl} target="_blank" rel="noreferrer">
              CodeChef
            </a>
            <span>{PROFILE.location}</span>
          </div>
        </div>
      </footer>

      {/* Left-Side 40vw #990000 Crimson Slide-Up Contact Drawer */}
      {contactOpen && (
        <>
          <div className="backdrop-blur" onClick={onCloseContact} />
          <aside className="contact-drawer" role="dialog" aria-modal="true" aria-label="Get in touch">
            <div>
              <div className="contact-drawer__top">
                <h3 className="contact-drawer__heading">
                  Get In
                  <span>Touch</span>
                </h3>
                <button
                  type="button"
                  className="circle-close"
                  onClick={onCloseContact}
                  aria-label="Close contact drawer"
                >
                  <X size={20} />
                </button>
              </div>

              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-field">
                  <label htmlFor="c-name">Your Good Name</label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="contact-field">
                  <label htmlFor="c-phone">Your Number</label>
                  <input
                    id="c-phone"
                    type="tel"
                    placeholder="+880..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="contact-field">
                  <label htmlFor="c-email">Your Email</label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="contact-field">
                  <label htmlFor="c-msg">Please Type Your Concern Here</label>
                  <textarea
                    id="c-msg"
                    rows={3}
                    required
                    placeholder="Tell me about the project, robotics build, or opportunity..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <div className="contact-drawer__actions">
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
