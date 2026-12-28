interface SigilProps {
  className?: string;
}

/**
 * Symmetrical sharp winged cybersigilism mark echoing the spinning 3D emblem
 * on meermohsin.me (top-left white 3D spinner & massive crimson footer crest).
 */
export function CircuitSigil({ className }: SigilProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 190"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Left sharp gothic wing */}
      <path d="M108 92C96 86 80 76 62 56C46 38 30 22 12 8C26 30 34 48 42 64C26 56 14 52 4 50C22 66 40 80 62 88C40 90 22 96 10 108C30 102 48 100 66 102C48 118 36 140 28 168C46 144 64 126 84 114C78 134 74 156 76 182C86 154 96 128 108 108Z" />
      <path d="M106 88C94 64 78 36 68 6C74 36 78 58 84 78C72 56 58 40 46 30C58 52 68 70 84 86Z" />
      <path d="M98 112C88 128 74 148 56 164C76 152 90 136 102 120Z" />
      {/* Right mirror sharp gothic wing */}
      <g transform="translate(220,0) scale(-1,1)">
        <path d="M108 92C96 86 80 76 62 56C46 38 30 22 12 8C26 30 34 48 42 64C26 56 14 52 4 50C22 66 40 80 62 88C40 90 22 96 10 108C30 102 48 100 66 102C48 118 36 140 28 168C46 144 64 126 84 114C78 134 74 156 76 182C86 154 96 128 108 108Z" />
        <path d="M106 88C94 64 78 36 68 6C74 36 78 58 84 78C72 56 58 40 46 30C58 52 68 70 84 86Z" />
        <path d="M98 112C88 128 74 148 56 164C76 152 90 136 102 120Z" />
      </g>
      {/* Center diamond spine */}
      <path d="M110 66L118 96L110 128L102 96Z" />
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
