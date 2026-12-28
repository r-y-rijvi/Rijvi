import { COURSES, PROFILE, STATS } from '../data/portfolio';

export function AboutAndStats() {
  return (
    <>
      <section id="about" className="about">
        <div className="about__eyebrow reveal-up">About Me · Philosophy</div>
        <h2 className="about__mega reveal-up">
          THIS WILL
          <br />
          FEEL
          <span className="about__mega-script">Different.</span>
        </h2>

        <div className="about__grid">
          <p className="about__statement reveal-up">
            I&apos;m a CSE undergraduate at <em>{PROFILE.university}</em>. I build autonomous
            robots, AIoT prototypes, and interactive web applications—driven by competitive
            programming and working toward a career in <em>game development</em> and <em>AI</em>.
          </p>

          <div className="about__details reveal-up">
            <div className="about__row">
              <div className="about__row-label">Education</div>
              <div className="about__row-value">{PROFILE.degree}</div>
              <div className="about__row-sub">{PROFILE.university}</div>
            </div>

            <div className="about__row">
              <div className="about__row-label">Competitive Programming</div>
              <div className="about__row-value">
                CodeChef {PROFILE.codechefTier} · Peak {PROFILE.codechefPeak}
              </div>
              <div className="about__row-sub">
                Handle: {PROFILE.codechefHandle} · Take-Off Preliminary 12th Place
              </div>
            </div>

            <div className="about__row">
              <div className="about__row-label">Technical Tracks</div>
              <div className="about__courses">
                {COURSES.map((course) => (
                  <div key={course.name} className="about__course-item">
                    <span>{course.name}</span>
                    <span className="about__course-status">{course.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-bleed solid #990000 crimson band with black Ruthie numerals */}
      <section id="stats" className="stats-band" data-red-band="true" aria-label="Highlights">
        <div className="stats-band__list">
          {STATS.map((stat) => (
            <div key={stat.label} className="stats-row reveal-up">
              <div className="stats-row__number">{stat.value}</div>
              <div className="stats-row__right">
                <div className="stats-row__label">{stat.label}</div>
                <p className="stats-row__detail">{stat.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Jagged torn edge transitioning #990000 crimson back into obsidian #000 */}
      <div className="band-tear" aria-hidden="true">
        <svg viewBox="0 0 1440 108" preserveAspectRatio="none">
          <polygon
            fill="#000000"
            points="0,108 0,62 66,40 148,72 224,28 318,60 402,20 492,56 588,24 674,66 768,16 860,52 952,26 1044,64 1138,22 1228,58 1326,28 1440,60 1440,108"
          />
        </svg>
      </div>
    </>
  );
}
