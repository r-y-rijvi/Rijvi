import { MILESTONES } from '../data/portfolio';
import { CircuitSigil } from './CircuitSigil';

export function JourneySection() {
  return (
    <section className="journey" aria-label="Journey and process">
      <div className="journey__crown reveal-up" aria-hidden="true">
        <CircuitSigil />
      </div>

      <div className="journey__intro reveal-up">
        <div className="journey__kicker">The Trajectory</div>
        <h2 className="journey__headline">
          From the first line of C++ to the <em>final prototype</em> — every stage forged with
          intention.
        </h2>
      </div>

      <div className="journey__timeline">
        <div className="journey__beam-halo" aria-hidden="true" />
        <div className="journey__beam" aria-hidden="true" />

        {MILESTONES.map((m) => (
          <article key={m.step} className={`milestone milestone--${m.align} reveal-up`}>
            <span className="milestone__node" aria-hidden="true" />
            <div className="milestone__step">Stage {m.step}</div>
            <h3 className="milestone__title">{m.title}</h3>
            <div className="milestone__subtitle">{m.subtitle}</div>
            <p className="milestone__desc">{m.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
