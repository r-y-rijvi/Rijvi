interface SigilProps {
  className?: string;
}

/**
 * Original sharp geometric eye/wing circuit emblem — reinterprets the
 * reference site's cybersigilism crest into a precision robotics optic mark.
 */
export function CircuitSigil({ className }: SigilProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Sharp outer wing-circuit arcs */}
      <path
        d="M6 60C36 42 64 26 110 20C156 26 184 42 214 60C184 78 156 94 110 100C64 94 36 78 6 60Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="miter"
      />
      <path
        d="M28 60C54 44 76 34 110 30C144 34 166 44 192 60C166 76 144 86 110 90C76 86 54 76 28 60Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      {/* Needle crown & lower spire */}
      <path d="M110 2L116 32L110 26L104 32L110 2Z" fill="currentColor" />
      <path d="M110 118L116 88L110 94L104 88L110 118Z" fill="currentColor" />
      {/* Lateral circuit barbs */}
      <path d="M16 40L44 48L24 54" stroke="currentColor" strokeWidth="1.6" />
      <path d="M204 40L176 48L196 54" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 80L44 72L24 66" stroke="currentColor" strokeWidth="1.6" />
      <path d="M204 80L176 72L196 66" stroke="currentColor" strokeWidth="1.6" />
      {/* Central optic aperture */}
      <path
        d="M72 60C86 43 134 43 148 60C134 77 86 77 72 60Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="110" cy="60" r="10.5" fill="currentColor" />
      <circle cx="110" cy="60" r="4" fill="#ffffff" fillOpacity="0.9" />
    </svg>
  );
}

/**
 * Radial spiky geometric crest rotating around the pre-footer CTA circle.
 */
export function SpikyRing({ className }: SigilProps) {
  const rays = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg
      className={className}
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle
        cx="160"
        cy="160"
        r="116"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.35"
      />
      {rays.map((deg) => {
        const isMajor = deg % 30 === 0;
        const inner = isMajor ? 104 : 116;
        const outer = isMajor ? 156 : 134;
        const rad = (deg * Math.PI) / 180;
        const x1 = 160 + Math.cos(rad) * inner;
        const y1 = 160 + Math.sin(rad) * inner;
        const x2 = 160 + Math.cos(rad) * outer;
        const y2 = 160 + Math.sin(rad) * outer;
        return (
          <line
            key={deg}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth={isMajor ? 2 : 1}
            strokeOpacity={isMajor ? 0.9 : 0.42}
          />
        );
      })}
    </svg>
  );
}
