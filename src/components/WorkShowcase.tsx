import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Box, X } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

interface WorkShowcaseProps {
  onOpen3DModel: (tab: 'lfr' | 'city') => void;
}

export function WorkShowcase({ onOpen3DModel }: WorkShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [drawerProject, setDrawerProject] = useState<ProjectItem | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);

  const active = PROJECTS[activeIndex];
  const prevProj = PROJECTS[(activeIndex - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProj = PROJECTS[(activeIndex + 1) % PROJECTS.length];

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = (activeIndex + 1) / PROJECTS.length;
  const dashOffset = circumference * (1 - progressRatio);

  // TRUE PINNED SCROLL STACK matching meermohsin.me (#work pins full-screen while scrolling through 01 -> 05)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: `+=${PROJECTS.length * 75}%`,
        pin: true,
        scrub: 0.5,
        snap: {
          snapTo: 1 / (PROJECTS.length - 1),
          duration: { min: 0.2, max: 0.45 },
          ease: 'power2.inOut',
        },
        onUpdate: (self) => {
          const idx = Math.min(
            PROJECTS.length - 1,
            Math.max(0, Math.round(self.progress * (PROJECTS.length - 1)))
          );
          setActiveIndex((cur) => (cur !== idx ? idx : cur));
        },
      });
      triggerRef.current = st;
      return () => {
        st.kill();
        triggerRef.current = null;
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  const jumpToProject = (idx: number) => {
    setActiveIndex(idx);
    const st = triggerRef.current;
    if (st) {
      const progress = idx / Math.max(1, PROJECTS.length - 1);
      const y = st.start + (st.end - st.start) * progress;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const openProject = (project: ProjectItem) => {
    setGalleryIdx(0);
    setDrawerProject(project);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerProject(null);
    };
    if (drawerProject) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [drawerProject]);

  const launch3D = (tab: 'lfr' | 'city') => {
    setDrawerProject(null);
    onOpen3DModel(tab);
  };

  return (
    <>
      <section id="work" ref={sectionRef} className="work" aria-label="Selected Work">
        {/* Heavily blurred full-bleed color-matched ambient background */}
        <div
          className="work__ambient-bg"
          style={{ backgroundImage: `url(${active.coverImage})` }}
          aria-hidden="true"
        />
        <div className="work__ambient-scrim" aria-hidden="true" />

        {/* Subtle label top-left matching "My work" in frame 16 */}
        <div className="work__header">
          <h2>My work</h2>
          <span className="work__counter-text">Scroll or select · {active.index} / 0{PROJECTS.length}</span>
        </div>

        {/* Pinned 3-Column Composition with Previous/Next Peeking Thumbnails Above & Below */}
        <div className="work__stage">
          <div className="work__left">
            <div className="work__category">
              {active.category} · {active.year}
            </div>
            <h3 className="work__title" key={`t-${active.id}`}>
              {active.title}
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

          <div className="work__center-stack">
            {/* Peeking previous project above */}
            <button
              type="button"
              className="work__peek"
              onClick={() => jumpToProject((activeIndex - 1 + PROJECTS.length) % PROJECTS.length)}
              aria-label={`Previous project ${prevProj.title}`}
            >
              <img src={prevProj.coverImage} alt={prevProj.title} />
            </button>

            {/* Centered crisp active card with spinning spiky VIEW cursor trigger */}
            <div
              className="work__mockup"
              data-cursor="view"
              onClick={() => openProject(active)}
              role="button"
              tabIndex={0}
              aria-label={`View ${active.title} case study`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') openProject(active);
              }}
            >
              <img
                key={active.id}
                src={active.coverImage}
                alt={`${active.title} — ${active.subtitle}`}
                style={{ objectPosition: active.coverPosition || 'center center' }}
              />
            </div>

            {/* Peeking next project below */}
            <button
              type="button"
              className="work__peek"
              onClick={() => jumpToProject((activeIndex + 1) % PROJECTS.length)}
              aria-label={`Next project ${nextProj.title}`}
            >
              <img src={nextProj.coverImage} alt={nextProj.title} />
            </button>
          </div>

          <div className="work__right">
            <p className="work__summary" key={`s-${active.id}`}>
              {active.summary}
            </p>
            <div
              className="work__progress-ring"
              aria-label={`Project ${active.index} of ${PROJECTS.length}`}
            >
              <svg viewBox="0 0 86 86">
                <circle
                  cx="43"
                  cy="43"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1.2"
                />
                <circle
                  cx="43"
                  cy="43"
                  r={radius}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22,1,0.36,1)' }}
                />
              </svg>
              <span className="work__progress-num">{active.index}</span>
            </div>
          </div>
        </div>

        {/* Bottom discrete quick jump pills */}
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

      {/* Left-Side 48vw Frosted Glass Case Study Drawer (exact match to frames 19–21!) */}
      {drawerProject && (
        <>
          <div className="backdrop-blur" onClick={() => setDrawerProject(null)} />
          <aside
            className="case-drawer case-drawer--left"
            role="dialog"
            aria-modal="true"
            aria-label={drawerProject.title}
          >
            <div className="case-drawer__media-wrap">
              <div className="case-drawer__hero-img">
                <img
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
                onClick={() => setDrawerProject(null)}
                aria-label="Close case study"
              >
                <X size={20} />
              </button>
            </div>

            <div className="case-drawer__body">
              <div className="photo-modal__meta">
                {drawerProject.event} · {drawerProject.year}
              </div>
              <h3 className="case-drawer__title">{drawerProject.title}</h3>
              <p className="case-drawer__overview">{drawerProject.overview}</p>

              <div className="case-drawer__tags">
                {drawerProject.stack.map((tag) => (
                  <span key={tag} className="case-drawer__tag">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="case-drawer__actions">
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
                  <a
                    href={drawerProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="case-drawer__live"
                  >
                    Launch Live Project <ArrowUpRight size={15} />
                  </a>
                )}
              </div>

              {drawerProject.gallery.length > 0 && (
                <div className="case-drawer__gallery-block">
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
              )}
            </div>
          </aside>
        </>
      )}
    </>
  );
}
