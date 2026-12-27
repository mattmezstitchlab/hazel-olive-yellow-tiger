import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";

export function SiteHeader({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [open, setOpen] = useState(false);
  const bar = tone === "dark" ? "border-blanc/15 bg-noir/90 text-blanc" : "border-noir/10 bg-blanc/95 text-noir";
  const muted = tone === "dark" ? "text-blanc/60 hover:text-blanc" : "text-gris hover:text-noir";
  return (
    <header className={`fixed top-0 z-40 w-full border-b backdrop-blur-sm ${bar}`}>
      <div className="shell flex h-16 items-center justify-between">
        <Link to="/" className="text-lg font-bold tracking-tight">
          AIME<span className="align-top text-xs">®</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <a className="kicker hover:opacity-60" href="/#manifeste">
            Manifeste
          </a>
          <a className="kicker hover:opacity-60" href="/#explorations">
            Explorations
          </a>
          <a className="kicker hover:opacity-60" href="/#proposer">
            Proposer
          </a>
          <a className="kicker hover:opacity-60" href="/#participer">
            Participer
          </a>
        </nav>
        <Link to="/atelier" className={`hidden items-center gap-1 kicker md:inline-flex ${muted}`}>
          Atelier <ArrowUpRight size={14} />
        </Link>
        <button className="grid h-11 w-11 place-items-center md:hidden" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} onClick={() => setOpen((v) => !v)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <nav className={`grid gap-4 border-t px-5 py-6 md:hidden ${tone === "dark" ? "border-blanc/15 bg-noir" : "border-noir/10 bg-blanc"}`}>
          {[
            ["#manifeste", "Manifeste"],
            ["#explorations", "Explorations"],
            ["#proposer", "Proposer"],
            ["#participer", "Participer"],
          ].map(([href, label]) => (
            <a key={href} className="kicker" href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          <Link to="/atelier" className="kicker" onClick={() => setOpen(false)}>
            Atelier
          </Link>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-noir text-blanc">
      <div className="shell">
        <div className="grid gap-10 border-b border-blanc/20 py-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-3xl font-semibold tracking-tight">AIME®</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-blanc/60">
              Architecture Intelligente de la Mémoire Ensemble.
            </p>
          </div>
          <div className="md:col-span-4 md:col-start-8">
            <p className="text-sm leading-relaxed text-blanc/80">
              Moins de complexité.
              <br />
              Plus de temps pour vivre.
            </p>
            <a className="mt-4 inline-flex items-center gap-1 text-sm text-mint" href="https://lemondeaime.com" target="_blank" rel="noreferrer">
              lemondeaime.com <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 py-5 text-blanc/50 md:flex-row">
          <span className="kicker">Matthieu Lecointre — artiste, concepteur et directeur artistique</span>
          <span className="kicker">Recherche ouverte · {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}

export function Frame({
  src,
  alt,
  ratio = "ratio-square",
  label,
}: {
  src?: string;
  alt: string;
  ratio?: string;
  label?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-voile ${ratio}`}>
      {src ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full min-h-40 items-end p-5">
          <span className="kicker text-gris">{label ?? "Image à ajouter dans l’atelier"}</span>
        </div>
      )}
    </div>
  );
}
