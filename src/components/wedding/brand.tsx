import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

export function Rosace({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="Rosace AIME">
      <defs>
        <linearGradient id="wedding-rosace-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#61E9C8" />
          <stop offset=".35" stopColor="#50BFFF" />
          <stop offset=".7" stopColor="#B5A2FF" />
          <stop offset="1" stopColor="#F68BC9" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="43" fill="none" stroke="url(#wedding-rosace-gradient)" strokeWidth="2" strokeDasharray="2 5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" strokeOpacity=".18" />
      {[
        [50, 7, "#50BFFF"], [93, 50, "#61E9C8"], [50, 93, "#B5A2FF"], [7, 50, "#F68BC9"],
      ].map(([x, y, color], index) => (
        <g key={index}>
          <line x1="50" y1="50" x2={x} y2={y} stroke={String(color)} strokeOpacity=".55" />
          <circle cx={x} cy={y} r="5" fill="#fbfbf9" stroke={String(color)} strokeWidth="1.5" />
        </g>
      ))}
      <circle cx="50" cy="50" r="5" fill="url(#wedding-rosace-gradient)" />
    </svg>
  );
}

export function WeddingLogo({ light = false }: { light?: boolean }) {
  return (
    <a href="/" className={`wedding-logo ${light ? "wedding-logo-light" : ""}`} aria-label="AIME Wedding — accueil">
      <Rosace size={38} />
      <span className="wedding-logo-word">AIME<sup>®</sup></span>
      <span className="wedding-logo-wedding">Wedding</span>
    </a>
  );
}

const NAV = [
  { label: "Modèles", href: "/modeles" },
  { label: "Fonctionnalités", href: "/fonctionnalites" },
  { label: "Tarifs", href: "/tarifs" },
  { label: "Invités", href: "/invites" },
  { label: "Prestataires", href: "/prestataires" },
];

export function WeddingHeader({ light = false }: { light?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <header className={`wedding-header ${light ? "wedding-header-light" : ""}`}>
      <div className="wedding-header-inner">
        <WeddingLogo light={light} />
        <nav className="wedding-desktop-nav" aria-label="Navigation principale">
          {NAV.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <div className="wedding-header-actions">
          <a href="/mon-espace" className="wedding-space-link"><span className="wedding-space-icon">✓</span> Mon espace</a>
          <button type="button" className="wedding-menu-button" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="wedding-mobile-nav" aria-label="Navigation mobile">
          {NAV.map((item) => <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}<ArrowUpRight size={15} /></a>)}
          <a href="/mon-espace" onClick={() => setOpen(false)}>Mon espace<ArrowUpRight size={15} /></a>
        </nav>
      )}
    </header>
  );
}

export function WeddingFooter() {
  return (
    <footer className="wedding-footer">
      <div className="wedding-footer-top">
        <div>
          <WeddingLogo light />
          <p className="wedding-footer-signature">Moins de complexité.<br />Plus de temps pour s’aimer.</p>
        </div>
        <div className="wedding-footer-links">
          <div><p>Découvrir</p><a href="/modeles">Les modèles</a><a href="/fonctionnalites">Fonctionnalités</a><a href="/tarifs">Tarifs</a></div>
          <div><p>Participer</p><a href="/invites">Invités</a><a href="/prestataires">Prestataires</a><a href="/demo">Mariage témoin</a></div>
          <div><p>Votre espace</p><a href="/mon-espace">Mon espace</a><a href="/atelier-mariage">Atelier maître</a><a href="/aime">Le Monde AIME</a><a href="/aime-os">AIME OS</a></div>
        </div>
      </div>
      <div className="wedding-footer-bottom"><span>Concevoir une fois. Composer à l’infini.</span><span>AIME® Wedding · {new Date().getFullYear()}</span></div>
    </footer>
  );
}
