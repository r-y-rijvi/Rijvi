import { PROFILE } from '../data/portfolio';

export function HeroSection() {
  return (
    <section id="home" className="hero">
      {/* Giant background uppercase white ticker scrolling behind the head */}
      <div className="hero__marquee" aria-hidden="true">
        <div className="hero__marquee-track">
          <span>It Was Always Going To Be This Way. · </span>
          <span>It Was Always Going To Be This Way. · </span>
          <span>It Was Always Going To Be This Way. · </span>
          <span>It Was Always Going To Be This Way. · </span>
        </div>
      </div>

      {/* High-resolution generated crimson-rim editorial portrait (zero real photos) */}
      <div className="hero__portrait-stage">
        <img
          src="/assets/hero-portrait.webp"
          alt="Ragiv Yesar Rijvi editorial portrait"
          className="hero__portrait-img"
          loading="eager"
        />
      </div>

      {/* Left Bio Blurb & Right 3-line Role Stack */}
      <div className="hero__content">
        <div className="hero__bio reveal-up">
          <div className="hero__bio-kicker">Portfolio</div>
          <h1>
            {PROFILE.fullName.split(' ').slice(0, 2).join(' ')}
            <br />
            {PROFILE.shortName}
          </h1>
          <p>{PROFILE.heroBio}</p>
        </div>

        <div className="hero__roles reveal-up" aria-label="Core roles">
          {PROFILE.roles.map((role) => (
            <span key={role}>{role}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
