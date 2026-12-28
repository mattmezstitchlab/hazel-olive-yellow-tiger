import { Reveal } from "../reveal";

/**
 * La rosace AI + ME (§4 — SECTION AI + ME). Trois gestes autour d'un centre :
 * AI comprend, + crée, ME mémorise. Illustration technologique au trait,
 * animation discrète par CSS (respectueuse de la réduction des animations).
 */
export function Rosace() {
  const gestures = [
    { label: "AI comprend", sub: "intelligence", color: "#50BFFF", angle: -90 },
    { label: "+ crée", sub: "création", color: "#61E9C8", angle: 30 },
    { label: "ME mémorise", sub: "mémoire", color: "#B5A2FF", angle: 150 },
  ];
  return (
    <div className="relative grid w-full max-w-md place-items-center">
      <svg viewBox="0 0 240 240" className="w-full" role="img" aria-label="Rosace AI plus ME">
        <defs>
          <linearGradient id="aimeRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#50BFFF" />
            <stop offset="50%" stopColor="#61E9C8" />
            <stop offset="100%" stopColor="#B5A2FF" />
          </linearGradient>
        </defs>
        {/* outer ring */}
        <circle cx="120" cy="120" r="104" fill="none" stroke="#0a0a0a" strokeOpacity="0.1" strokeWidth="1" />
        <circle
          cx="120"
          cy="120"
          r="104"
          fill="none"
          stroke="url(#aimeRing)"
          strokeWidth="2"
          strokeDasharray="3 7"
          strokeLinecap="round"
          className="aime-rotate"
        />
        {/* gesture arcs */}
        {gestures.map((g) => {
          const rad = ((g.angle - 90) * Math.PI) / 180;
          const x = 120 + Math.cos(rad) * 104;
          const y = 120 + Math.sin(rad) * 104;
          return (
            <g key={g.label}>
              <line
                x1="120"
                y1="120"
                x2={x}
                y2={y}
                stroke={g.color}
                strokeWidth="1.5"
                strokeOpacity="0.55"
              />
              <circle cx={x} cy={y} r="14" fill="#fbfbf9" stroke={g.color} strokeWidth="2" />
              <circle cx={x} cy={y} r="4" fill={g.color} />
            </g>
          );
        })}
        {/* centre capsule */}
        <circle cx="120" cy="120" r="42" fill="#0a0a0a" />
        <text x="120" y="116" textAnchor="middle" fill="#fbfbf9" fontSize="20" fontWeight="700" fontFamily="Outfit, sans-serif">
          AIME
        </text>
        <text x="120" y="134" textAnchor="middle" fill="#61E9C8" fontSize="9" fontWeight="500" letterSpacing="2" fontFamily="Outfit, sans-serif">
          + ME
        </text>
      </svg>
      <style>{`
        .aime-rotate {
          transform-origin: 120px 120px;
          animation: aime-spin 48s linear infinite;
        }
        @keyframes aime-spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          .aime-rotate { animation: none; }
        }
      `}</style>
    </div>
  );
}

export function AiMeSection({ title, description }: { title: string; description: string }) {
  return (
    <Reveal className="grid items-center gap-12 md:grid-cols-2">
      <Rosace />
      <div>
        <div className="grid gap-6">
          {[
            ["AI", "comprend", "#50BFFF"],
            ["+", "crée", "#61E9C8"],
            ["ME", "mémorise", "#B5A2FF"],
          ].map(([a, b, c]) => (
            <div key={a} className="flex items-baseline gap-5">
              <span className="text-3xl font-bold tracking-tight" style={{ color: c }}>{a}</span>
              <span className="text-xl font-light text-encre">{b}</span>
            </div>
          ))}
        </div>
        <h3 className="mt-10 text-xl-display">{title}</h3>
        <p className="mt-5 max-w-md text-base leading-relaxed text-gris">{description}</p>
      </div>
    </Reveal>
  );
}
