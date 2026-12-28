interface SigilProps {
  className?: string;
}

/**
 * Razor-thin sharp symmetrical gothic cybersigilism emblem matching meermohsin.me's
 * delicate winged eye crest (clean negative space, never a solid blob!).
 */
export function CircuitSigil({ className }: SigilProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 260 190"
      fill="none"
      stroke="currentColor"
      strokeLinecap="butt"
      strokeLinejoin="miter"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Left delicate sharp gothic wing filaments */}
      <path d="M126 95 C106 82, 84 62, 52 28 C66 56, 78 72, 92 84 C68 74, 42 62, 12 48 C42 74, 68 88, 96 95 C68 100, 42 110, 18 128 C48 118, 76 110, 100 108 C80 124, 62 146, 48 176 C70 150, 92 128, 114 112" strokeWidth="2.8" fill="currentColor" fillOpacity="0.22" />
      <path d="M122 88 C108 60, 94 34, 82 8" strokeWidth="1.8" />
      <path d="M116 92 C92 66, 62 44, 24 22" strokeWidth="1.4" />
      <path d="M114 98 C82 94, 44 86, 6 78" strokeWidth="1.3" />
      <path d="M118 104 C90 120, 62 138, 30 156" strokeWidth="1.4" />
      <path d="M124 108 C110 138, 100 162, 92 184" strokeWidth="1.6" />
      {/* Right mirrored delicate sharp wing filaments */}
      <g transform="translate(260,0) scale(-1,1)">
        <path d="M126 95 C106 82, 84 62, 52 28 C66 56, 78 72, 92 84 C68 74, 42 62, 12 48 C42 74, 68 88, 96 95 C68 100, 42 110, 18 128 C48 118, 76 110, 100 108 C80 124, 62 146, 48 176 C70 150, 92 128, 114 112" strokeWidth="2.8" fill="currentColor" fillOpacity="0.22" />
        <path d="M122 88 C108 60, 94 34, 82 8" strokeWidth="1.8" />
        <path d="M116 92 C92 66, 62 44, 24 22" strokeWidth="1.4" />
        <path d="M114 98 C82 94, 44 86, 6 78" strokeWidth="1.3" />
        <path d="M118 104 C90 120, 62 138, 30 156" strokeWidth="1.4" />
        <path d="M124 108 C110 138, 100 162, 92 184" strokeWidth="1.6" />
      </g>
      {/* Pierced center eye diamond */}
      <path d="M130 74 L138 95 L130 118 L122 95 Z" fill="currentColor" stroke="none" />
      <circle cx="130" cy="95" r="3" fill="#000000" stroke="none" />
    </svg>
  );
}

/**
 * Radial spiky gothic sigil ring rotating around the pre-footer CTA circle.
 */
export function SpikyRing({ className }: SigilProps) {
  const spikes = Array.from({ length: 32 }, (_, i) => i * 11.25);
  return (
    <svg
      className={className}
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="160" cy="160" r="108" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.65" />
      <circle cx="160" cy="160" r="120" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.35" strokeDasharray="4 6" />
      {spikes.map((deg, idx) => {
        const isMajor = idx % 4 === 0;
        const inner = isMajor ? 98 : 108;
        const outer = isMajor ? 158 : idx % 2 === 0 ? 138 : 124;
        const rad = (deg * Math.PI) / 180;
        const perp = rad + Math.PI / 2;
        const w = isMajor ? 4.5 : 2;
        const x1 = 160 + Math.cos(rad) * inner + Math.cos(perp) * w;
        const y1 = 160 + Math.sin(rad) * inner + Math.sin(perp) * w;
        const x2 = 160 + Math.cos(rad) * outer;
        const y2 = 160 + Math.sin(rad) * outer;
        const x3 = 160 + Math.cos(rad) * inner - Math.cos(perp) * w;
        const y3 = 160 + Math.sin(rad) * inner - Math.sin(perp) * w;
        return (
          <polygon
            key={deg}
            points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`}
            fill="currentColor"
            opacity={isMajor ? 0.95 : 0.62}
          />
        );
      })}
    </svg>
  );
}
