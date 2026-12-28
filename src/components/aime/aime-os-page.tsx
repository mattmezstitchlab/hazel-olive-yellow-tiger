import { useMemo } from "react";
import { Link, useSearch } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "./chrome";
import { Reveal } from "./reveal";

const FOCUSES = [
  { key: "bureau", label: "Mon bureau", items: ["Dossiers", "Mémoire", "Applications", "Atelier"] },
  { key: "mariage", label: "Mariage", items: ["Invités", "Prestataires", "Budget", "Planning", "Musique", "Mini-site"] },
  { key: "musique", label: "Musique", items: ["Agenda", "Extraits", "Présence"] },
  { key: "entreprise", label: "Entreprise", items: ["Projets", "Mémoire", "Équipe", "Rapports"] },
];

export function AimeOsPage() {
  const search = useSearch({ strict: false }) as { focus?: string };
  const focus = FOCUSES.find((f) => f.key === search.focus) ?? FOCUSES[0];

  // Build a radial layout of the focus's items around the centre.
  const items = focus.items;
  const points = useMemo(
    () =>
      items.map((label, index) => {
        const angle = (index / items.length) * Math.PI * 2 - Math.PI / 2;
        const radius = 150;
        return {
          label,
          x: 160 + Math.cos(angle) * radius,
          y: 160 + Math.sin(angle) * radius,
          angle,
        };
      }),
    [items],
  );

  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell pb-10 pt-16 md:pt-24">
          <Reveal>
            <span className="eyebrow text-architecture">AIME OS</span>
            <h1 className="mt-6 max-w-5xl text-display">L’ordinateur que vous auriez aimé avoir.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-encre">
              Un environnement numérique qui s’adapte à votre quotidien, à vos projets et à votre manière de travailler. Le site LE MONDE AIME et AIME OS restent indépendants : l’administrateur choisit manuellement ce qu’il souhaite présenter.
            </p>
          </Reveal>
        </div>

        <div className="shell-narrow grid gap-12 pb-16 md:grid-cols-12">
          <div className="md:col-span-6">
            <Reveal>
              <span className="eyebrow text-gris">Le bureau</span>
              <div className="mt-6 aspect-square w-full rounded-3xl border border-noir/10 bg-noir p-6 text-blanc relative overflow-hidden">
                <svg viewBox="0 0 320 320" className="h-full w-full">
                  <defs>
                    <linearGradient id="osRing" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#50BFFF" />
                      <stop offset="50%" stopColor="#61E9C8" />
                      <stop offset="100%" stopColor="#B5A2FF" />
                    </linearGradient>
                  </defs>
                  <circle cx="160" cy="160" r="168" fill="none" stroke="#ffffff" strokeOpacity="0.08" />
                  <circle cx="160" cy="160" r="168" fill="none" stroke="url(#osRing)" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" className="os-rotate" />
                  {points.map((p) => (
                    <g key={p.label}>
                      <line x1="160" y1="160" x2={p.x} y2={p.y} stroke={focus.key === "bureau" ? "#61E9C8" : "#ffffff"} strokeOpacity="0.4" strokeWidth="1.5" />
                      <circle cx={p.x} cy={p.y} r="26" fill="#0a0a0a" stroke="#ffffff" strokeOpacity="0.5" />
                      <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fill="#fbfbf9" fontSize="13" fontFamily="Outfit, sans-serif">
                        {p.label.slice(0, 3)}
                      </text>
                    </g>
                  ))}
                  <circle cx="160" cy="160" r="58" fill="#61E9C8" />
                  <text x="160" y="154" textAnchor="middle" fill="#0a0a0a" fontSize="18" fontWeight="700" fontFamily="Outfit, sans-serif">AIME</text>
                  <text x="160" y="172" textAnchor="middle" fill="#0a0a0a" fontSize="10" fontWeight="600" letterSpacing="2" fontFamily="Outfit, sans-serif">OS</text>
                </svg>
                <p className="absolute bottom-5 left-6 kicker text-mint">Rosace autour du dossier : {focus.label}</p>
              </div>
              <style>{`
                .os-rotate { transform-origin: 160px 160px; animation: os-spin 60s linear infinite; }
                @keyframes os-spin { to { transform: rotate(360deg); } }
                @media (prefers-reduced-motion: reduce) { .os-rotate { animation: none; } }
              `}</style>
            </Reveal>
          </div>

          <div className="md:col-span-5 md:col-start-8">
            <Reveal>
              <span className="eyebrow text-gris">Changer de focus</span>
              <p className="mt-5 text-base leading-relaxed text-encre">
                Les liens profonds compatibles avec AIME OS afficheront, ultérieurement, le bureau complet avec une rosace animée autour du dossier concerné.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {FOCUSES.map((f) => (
                  <a
                    key={f.key}
                    href={f.key === "bureau" ? "/aime-os" : `/aime-os?focus=${f.key}`}
                    className={`press inline-flex h-11 items-center gap-2 rounded-full border px-4 kicker transition ${
                      focus.key === f.key ? "border-noir bg-noir text-ivoire" : "border-noir/20 text-encre hover:border-noir/50"
                    }`}
                  >
                    {f.label}
                  </a>
                ))}
              </div>
              <div className="mt-8 space-y-4">
                <div>
                  <p className="kicker text-gris">Le dossier actuel</p>
                  <p className="mt-2 text-lg font-medium tracking-tight">{focus.label}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {focus.items.map((item) => (
                      <li key={item} className="rounded-full bg-nacre px-3 py-1 text-xs text-encre">{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="/#participer" className="press inline-flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
                  Composer mon bureau <ArrowUpRight size={15} />
                </a>
                <Link to="/technologies" className="press inline-flex h-12 items-center gap-2 border border-noir/30 px-5 kicker">
                  Découvrir <ArrowUpRight size={15} />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="shell pb-24">
          <Reveal className="flex flex-wrap items-center justify-between gap-6 border-t border-noir/12 pt-10">
            <p className="max-w-xl text-sm leading-relaxed text-gris">
              AIME OS et ce site restent indépendants. Aucune synchronisation automatique des contenus : l’administrateur choisit manuellement les créations et fonctionnalités à présenter, avec un champ URL configurable dans chaque fiche.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("prism-cta");
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                  // Déclenche le + universel si PrismGate est en scope.
                  window.dispatchEvent(new CustomEvent("aime:open-prism"));
                }}
                className="press inline-flex h-11 items-center gap-2 bg-noir px-5 kicker text-ivoire"
              >
                Je veux ce bureau <ArrowUpRight size={14} />
              </button>
              <Link to="/artothèque" className="press inline-flex h-11 items-center gap-2 border border-noir/30 px-5 kicker">
                Voir l’artothèque <ArrowUpRight size={14} />
              </Link>
            </div>
          </Reveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
