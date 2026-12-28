import { useState } from 'react';
import { CAPABILITIES } from '../data/portfolio';
import { CircuitSigil } from './CircuitSigil';

export function CapabilitiesSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = CAPABILITIES[activeIdx];

  return (
    <section id="skills" className="capabilities">
      {/* Thin crimson geometric perspective wireframe grid */}
      <svg
        className="capabilities__wireframe"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <rect x="60" y="60" width="1320" height="780" stroke="#990000" strokeWidth="1" />
        <line x1="60" y1="60" x2="1380" y2="840" stroke="#d60407" strokeWidth="0.7" />
        <line x1="1380" y1="60" x2="60" y2="840" stroke="#d60407" strokeWidth="0.7" />
        <line x1="720" y1="0" x2="720" y2="900" stroke="#990000" strokeWidth="0.7" />
        <line x1="0" y1="450" x2="1440" y2="450" stroke="#990000" strokeWidth="0.7" />
        <circle cx="720" cy="450" r="245" stroke="#d60407" strokeWidth="0.7" strokeDasharray="6 9" />
      </svg>

      <div className="capabilities__inner">
        <div className="capabilities__crest reveal-up">
          <CircuitSigil className="capabilities__crest-sigil" />
          <span>Core Capabilities &amp; Craft</span>
        </div>

        <div className="capabilities__tabs" role="tablist" aria-label="Capability tracks">
          {CAPABILITIES.map((cap, idx) => (
            <button
              key={cap.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              className={`capabilities__tab ${idx === activeIdx ? 'is-active' : ''}`}
              onClick={() => setActiveIdx(idx)}
            >
              0{idx + 1} · {cap.scriptTitle}
            </button>
          ))}
        </div>

        <div className="capabilities__stage">
          <div key={active.id} className="reveal-up">
            <div className="capabilities__script">{active.scriptTitle}</div>
            <h3 className="capabilities__label">{active.label}</h3>
            <p className="capabilities__tagline">{active.tagline}</p>
            <div className="capabilities__skills">
              {active.skills.map((skill) => (
                <div key={skill} className="capabilities__skill-chip">
                  {skill}
                </div>
              ))}
            </div>
          </div>

          <div className="capabilities__visual">
            <div className="capabilities__tilt-card">
              <img src={active.image} alt={active.label} />
              <div className="capabilities__card-index">
                <span>
                  0{activeIdx + 1} / 0{CAPABILITIES.length}
                </span>
                <span>{active.label}</span>
              </div>
            </div>
          </div>
        </div>

        <p className="capabilities__quote reveal-up">
          &ldquo;Hardware teaches you constraints. Algorithms teach you precision. Together, they
          build machines meant to command the room.&rdquo;
        </p>
      </div>
    </section>
  );
}
