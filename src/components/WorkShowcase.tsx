import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Box, X } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

interface WorkShowcaseProps {
  onOpen3DModel: (tab: 'lfr' | 'city') => void;
}

/**
 * Exact replica of meermohsin.me's Mp(offset) pinned depth-stack animation:
 * offset === 0  -> center crisp scale 1, opacity 1
 * offset === -1 -> top peek scale 0.3, opacity 0.4
 * offset === +1 -> bottom peek scale 0.3, opacity 0.4
 * All 5 cards slide smoothly as ScrollTrigger scrubs 0 -> Hs*100%.
 */
function slotStyle(delta: number) {
  if (delta === 0) return { yPercent: 0, scale: 1, opacity: 1, zIndex: 10, pointerEvents: 'auto' as const };
  if (delta === -1) return { yPercent: -102, scale: 0.34, opacity: 0.42, zIndex: 4, pointerEvents: 'auto' as const };
  if (delta === 1) return { yPercent: 102, scale: 0.34, opacity: 0.42, zIndex: 4, pointerEvents: 'auto' as const };
  if (delta <= -2) return { yPercent: -160, scale: 0.12, opacity: 0, zIndex: 1, pointerEvents: 'none' as const };
  return { yPercent: 160, scale: 0.12, opacity: 0, zIndex: 1, pointerEvents: 'none' as const };
}

export function WorkShowcase({ onOpen3DModel }: WorkShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const drawerImgRef = useRef<HTMLImageElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ringRef = useRef<SVGCircleElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [drawerProject, setDrawerProject] = useState<ProjectItem | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const active = PROJECTS[activeIndex];

  // Continuous ScrollTrigger depth-stack choreography across all 5 project cards
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      // Initial card stack layout
      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const s = slotStyle(idx);
        gsap.set(card, { yPercent: s.yPercent, scale: s.scale, opacity: s.opacity, zIndex: s.zIndex });
      });

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: `+=${PROJECTS.length * 95}%`,
        pin: true,
        scrub: 0.25,
        anticipatePin: 1,
        onUpdate: (self) => {
          const total = PROJECTS.length;
          const pos = self.progress * (total - 1);
          const idx = Math.min(total - 1, Math.max(0, Math.round(pos)));
          const frac = self.progress * total - Math.floor(self.progress * total);

          cardRefs.current.forEach((card, i) => {
            if (!card) return;
            const d = i - idx;
            const s = slotStyle(d);
            gsap.to(card, {
              yPercent: s.yPercent,
              scale: s.scale,
              opacity: s.opacity,
              duration: 0.55,
              ease: 'power3.out',
              overwrite: true,
            });
            card.style.zIndex = String(s.zIndex);
            card.style.pointerEvents = s.pointerEvents;
          });

          if (ringRef.current) {
            ringRef.current.style.strokeDashoffset = String(circumference * (1 - Math.max(0.08, frac)));
          }

          setActiveIndex((cur) => (cur !== idx ? idx : cur));
        },
      });
      triggerRef.current = st;

      return () => {
        st.kill();
        triggerRef.current = null;
      };
    });

    return () => mm.revert();
  }, [circumference]);

  // Animate title & description words upward on every project change (exact PM() in ref_anim_1.txt!)
  useEffect(() => {
    const titleWords = textRef.current?.querySelectorAll('.w-word');
    const descWords = descRef.current?.querySelectorAll('.w-word');
    if (titleWords?.length) {
      gsap.fromTo(
        titleWords,
        { y: 38, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.04, duration: 0.45, ease: 'power3.out', overwrite: true }
      );
    }
    if (descWords?.length) {
      gsap.fromTo(
        descWords,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.016, duration: 0.35, ease: 'power2.out', overwrite: true }
      );
    }
  }, [activeIndex]);

  // Left-side 48vw frosted Case Study drawer clip-path entrance (exact HM() in ref_anim_1.txt!)
  useEffect(() => {
    if (!drawerProject) return;
    document.body.style.overflow = 'hidden';
    const d = drawerRef.current;
    const im = drawerImgRef.current;
    if (d) {
      gsap.fromTo(
        d,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'power4.inOut' }
      );
      gsap.fromTo(
        d.querySelectorAll('.cd-anim'),
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.07, duration: 0.75, delay: 0.42, ease: 'power3.out' }
      );
    }
    if (im) {
      gsap.fromTo(
        im,
        { clipPath: 'inset(45% 45% 45% 45%)', opacity: 0 },
        { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.15, delay: 0.25, ease: 'power4.inOut' }
      );
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [drawerProject]);

  const closeDrawer = () => {
    const d = drawerRef.current;
    if (!d) {
      setDrawerProject(null);
      return;
    }
    gsap.to(d, {
      clipPath: 'inset(100% 0% 0% 0%)',
      duration: 0.75,
      ease: 'power4.inOut',
      onComplete: () => setDrawerProject(null),
    });
  };

  const jumpToProject = (idx: number) => {
    setActiveIndex(idx);
    const st = triggerRef.current;
    if (st) {
      const progress = idx / Math.max(1, PROJECTS.length - 1);
      window.scrollTo({ top: st.start + (st.end - st.start) * progress, behavior: 'smooth' });
    }
  };

  const launch3D = (tab: 'lfr' | 'city') => {
    setDrawerProject(null);
    onOpen3DModel(tab);
  };

  return (
    <>
      <section id="work" ref={sectionRef} className="work" aria-label="Selected Work">
        <div
          className="work__ambient-bg"
          style={{ backgroundImage: `url(${active.coverImage})` }}
          aria-hidden="true"
        />
        <div className="work__ambient-scrim" aria-hidden="true" />

        <div className="work__header">
          <h2>My work</h2>
          <span className="work__counter-text">
            {active.index} / 0{PROJECTS.length}
          </span>
        </div>

        <div className="work__stage">
          {/* Left Word-by-Word Title */}
          <div className="work__left" ref={textRef}>
            <div className="work__category">
              {active.category} · {active.year}
            </div>
            <h3 className="work__title" key={`t-${active.id}`}>
              {active.title.split(' ').map((w, i) => (
                <span key={i} className="w-word-mask">
                  <span className="w-word">{w} </span>
                </span>
              ))}
            </h3>
            <div className="work__event">{active.event}</div>
            <div className="work__actions">
              {active.modelTab && (
                <button
                  type="button"
                  className="work__btn"
                  onClick={() => launch3D(active.modelTab!)}
                >
                  Open 3D <Box size={14} />
                </button>
              )}
              {active.liveUrl && (
                <a href={active.liveUrl} target="_blank" rel="noreferrer" className="work__btn">
                  Live Site <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          </div>

          {/* Center Absolute 5-Card Depth Stack (matching Mp(offset)!) */}
          <div className="work__stack-viewport">
            {PROJECTS.map((proj, idx) => (
              <div
                key={proj.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="work__stack-card"
                data-cursor={idx === activeIndex ? 'view' : undefined}
                onClick={() => {
                  if (idx === activeIndex) {
                    setGalleryIdx(0);
                    setDrawerProject(proj);
                  } else {
                    jumpToProject(idx);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`${proj.title} case study`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    if (idx === activeIndex) {
                      setGalleryIdx(0);
                      setDrawerProject(proj);
                    } else {
                      jumpToProject(idx);
                    }
                  }
                }}
              >
                <img
                  src={proj.coverImage}
                  alt={`${proj.title} — ${proj.subtitle}`}
                  style={{ objectPosition: proj.coverPosition || 'center center' }}
                />
              </div>
            ))}
          </div>

          {/* Right Word-by-Word Description & Live SVG Circle Arc */}
          <div className="work__right">
            <p className="work__summary" ref={descRef} key={`s-${active.id}`}>
              {active.summary.split(' ').map((w, i) => (
                <span key={i} className="w-word-mask">
                  <span className="w-word">{w} </span>
                </span>
              ))}
            </p>
            <div className="work__progress-ring">
              <svg viewBox="0 0 86 86">
                <circle cx="43" cy="43" r={radius} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
                <circle
                  ref={ringRef}
                  cx="43"
                  cy="43"
                  r={radius}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * 0.6}
                />
              </svg>
              <span className="work__progress-num">{active.index}</span>
            </div>
          </div>
        </div>

        <div className="work__controls">
          <div className="work__selector-list" role="tablist" aria-label="Choose project">
            {PROJECTS.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={`work__selector ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={() => jumpToProject(idx)}
              >
                {proj.index} · {proj.title}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Left-Side 48vw Frosted Glass Case Study Drawer with Clip-Path Unclip */}
      {drawerProject && (
        <>
          <div className="backdrop-blur" onClick={closeDrawer} />
          <aside
            ref={drawerRef}
            className="case-drawer case-drawer--left"
            role="dialog"
            aria-modal="true"
            aria-label={drawerProject.title}
          >
            <div className="case-drawer__media-wrap">
              <div className="case-drawer__hero-img">
                <img
                  ref={drawerImgRef}
                  src={drawerProject.gallery[galleryIdx].src}
                  alt={drawerProject.gallery[galleryIdx].caption}
                  style={{
                    objectPosition: drawerProject.gallery[galleryIdx].position || 'center center',
                  }}
                />
              </div>
              <button
                type="button"
                className="circle-close case-drawer__float-close"
                onClick={closeDrawer}
                aria-label="Close case study"
              >
                <X size={20} />
              </button>
            </div>

            <div className="case-drawer__body">
              <div className="photo-modal__meta cd-anim">
                {drawerProject.event} · {drawerProject.year}
              </div>
              <h3 className="case-drawer__title cd-anim">{drawerProject.title}</h3>
              <p className="case-drawer__overview cd-anim">{drawerProject.overview}</p>

              <div className="case-drawer__tags cd-anim">
                {drawerProject.stack.map((tag) => (
                  <span key={tag} className="case-drawer__tag">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="case-drawer__actions cd-anim">
                {drawerProject.modelTab && (
                  <button
                    type="button"
                    className="case-drawer__live"
                    onClick={() => launch3D(drawerProject.modelTab!)}
                  >
                    Inspect Interactive 3D <Box size={15} />
                  </button>
                )}
                {drawerProject.liveUrl && (
                  <a href={drawerProject.liveUrl} target="_blank" rel="noreferrer" className="case-drawer__live">
                    Launch Live Project <ArrowUpRight size={15} />
                  </a>
                )}
              </div>

              <div className="case-drawer__gallery-block cd-anim">
                <div className="case-drawer__gallery-label">Gallery</div>
                <div className="case-drawer__thumbs">
                  {drawerProject.gallery.map((item, idx) => (
                    <button
                      key={item.src}
                      type="button"
                      className={`case-drawer__thumb ${idx === galleryIdx ? 'is-active' : ''}`}
                      onClick={() => setGalleryIdx(idx)}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <img
                        src={item.src}
                        alt={item.caption}
                        style={{ objectPosition: item.position || 'center center' }}
                      />
                    </button>
                  ))}
                </div>
                <p className="case-drawer__caption">{drawerProject.gallery[galleryIdx].caption}</p>
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
