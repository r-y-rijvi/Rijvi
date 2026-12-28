import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Box, Plus, X } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';

interface WorkShowcaseProps {
  onOpen3DModel: (tab: 'lfr' | 'city') => void;
}

export function WorkShowcase({ onOpen3DModel }: WorkShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [drawerProject, setDrawerProject] = useState<ProjectItem | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);

  const active = PROJECTS[activeIndex];
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = (activeIndex + 1) / PROJECTS.length;
  const dashOffset = circumference * (1 - progressRatio);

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

  const step = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + PROJECTS.length) % PROJECTS.length);
  };

  const launch3D = (tab: 'lfr' | 'city') => {
    setDrawerProject(null);
    onOpen3DModel(tab);
  };

  return (
    <>
      <section id="work" className="work" aria-label="Selected Work">
        <div
          className="work__ambient-bg"
          style={{ backgroundImage: `url(${active.coverImage})` }}
          aria-hidden="true"
        />
        <div className="work__ambient-scrim" aria-hidden="true" />

        <div className="work__header">
          <h2>Selected Work · Robotics, AIoT &amp; Web</h2>
          <span className="work__counter-text">
            {active.index} / 0{PROJECTS.length}
          </span>
        </div>

        <div className="work__stage">
          {/* Left Meta */}
          <div className="work__left">
            <div className="work__category">
              {active.category} · {active.year}
            </div>
            <h3 className="work__title">{active.title}</h3>
            <div className="work__event">{active.event}</div>
            <div className="work__actions">
              <button
                type="button"
                className="work__btn work__btn--solid"
                onClick={() => openProject(active)}
              >
                Case Study <Plus size={14} />
              </button>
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
                <a
                  href={active.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="work__btn"
                >
                  Live Site <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          </div>

          {/* Center Preview Mockup */}
          <div
            className="work__mockup"
            onClick={() => openProject(active)}
            role="button"
            tabIndex={0}
            aria-label={`Inspect ${active.title} case study`}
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

          {/* Right Description & Circular SVG Ruthie Progress Ring */}
          <div className="work__right">
            <p className="work__summary">{active.summary}</p>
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
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.2"
                />
                <circle
                  cx="43"
                  cy="43"
                  r={radius}
                  fill="none"
                  stroke="#d60407"
                  strokeWidth="2"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22,1,0.36,1)' }}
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
                onClick={() => setActiveIndex(idx)}
              >
                {proj.index} · {proj.title}
              </button>
            ))}
          </div>

          <div className="work__arrows">
            <button
              type="button"
              className="work__arrow-btn"
              onClick={() => step(-1)}
              aria-label="Previous project"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              className="work__arrow-btn"
              onClick={() => step(1)}
              aria-label="Next project"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Case Study Slide-Over Drawer (Zero human photos inside!) */}
      {drawerProject && (
        <>
          <div className="backdrop-blur" onClick={() => setDrawerProject(null)} />
          <aside className="case-drawer" role="dialog" aria-modal="true" aria-label={drawerProject.title}>
            <div className="case-drawer__top">
              <div>
                <div className="photo-modal__meta">
                  {drawerProject.index} · {drawerProject.category} · {drawerProject.year}
                </div>
                <h3 className="case-drawer__title">{drawerProject.title}</h3>
                <div className="case-drawer__sub">{drawerProject.event}</div>
              </div>
              <button
                type="button"
                className="circle-close"
                onClick={() => setDrawerProject(null)}
                aria-label="Close case study"
              >
                <X size={20} />
              </button>
            </div>

            <div className="case-drawer__hero-img">
              <img
                src={drawerProject.gallery[galleryIdx].src}
                alt={drawerProject.gallery[galleryIdx].caption}
                style={{
                  objectPosition: drawerProject.gallery[galleryIdx].position || 'center center',
                }}
              />
            </div>
            <p className="case-drawer__caption">{drawerProject.gallery[galleryIdx].caption}</p>

            {drawerProject.gallery.length > 1 && (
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
            )}

            <p className="case-drawer__overview">{drawerProject.overview}</p>

            <div>
              <div className="about__row-label">Key Highlights</div>
              <ul className="case-drawer__list">
                {drawerProject.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>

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
          </aside>
        </>
      )}
    </>
  );
}
