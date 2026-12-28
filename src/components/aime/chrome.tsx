import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Cpu,
  GalleryHorizontalEnd,
  LayoutGrid,
  Menu,
  MonitorSmartphone,
  Search,
  X,
} from "lucide-react";
import { isDirectVideo, videoEmbedSrc } from "./media";
import type { NavLink, Project } from "@/lib/atelier/types";

/** Pictogram per navigation group — presentation map; destinations stay admin-managed. */
const GROUP_ICON: Record<string, typeof MonitorSmartphone> = {
  "AIME OS": MonitorSmartphone,
  Applications: LayoutGrid,
  Métiers: Briefcase,
  Technologies: Cpu,
  Artothèque: GalleryHorizontalEnd,
  Manifeste: BookOpen,
};

function groupIcon(group: string) {
  return GROUP_ICON[group] ?? LayoutGrid;
}

function Brand() {
  return (
    <Link to="/" className="press text-lg font-bold tracking-tight">
      AIME<span className="align-top text-xs font-normal">®</span>
    </Link>
  );
}

/** A single large dropdown mega-menu, organised in columns. */
function MegaMenu({ links, onNavigate }: { links: NavLink[]; onNavigate: () => void }) {
  const columns = new Map<string, NavLink[]>();
  for (const link of links) {
    const group = link.group_name || "Principal";
    const arr = columns.get(group) ?? [];
    arr.push(link);
    columns.set(group, arr);
  }
  return (
    <div className="absolute left-0 top-full w-[min(640px,88vw)] pt-3">
      <div className="overflow-hidden rounded-2xl border border-noir/10 bg-ivoire/95 shadow-[0_24px_60px_-24px_rgba(10,10,10,0.35)] backdrop-blur-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2">
          {Array.from(columns.entries()).map(([group, items]) => {
            const Icon = groupIcon(group);
            return (
              <div key={group} className="border-b border-noir/8 p-6 sm:last:border-b-0 [&:not(:first-child)]:border-l border-noir/8">
                <p className="flex items-center gap-2 kicker text-gris">
                  <Icon size={15} strokeWidth={1.6} />
                  {group}
                </p>
                <ul className="mt-5 space-y-1">
                  {items.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={internalHref(item.href)}
                        onClick={onNavigate}
                        className="group/item flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-sm text-encre transition hover:bg-nacre"
                      >
                        <span className="font-medium tracking-tight">{item.label}</span>
                        <ArrowUpRight size={14} className="text-gris opacity-0 transition group-hover/item:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Only treat a path as an internal router link when it is a real path. */
function internalHref(href: string): string {
  if (href.startsWith("http") || href.startsWith("mailto")) return href;
  return href;
}

export function SiteHeader({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [nav, setNav] = useState<NavLink[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => {
    let alive = true;
    import("@/lib/atelier/server").then(({ getPublicSite }) => {
      getPublicSite().then((site) => {
        if (alive) setNav(site.nav);
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  const bar =
    tone === "dark"
      ? "border-blanc/15 bg-noir/85 text-blanc"
      : "nav-veil border-noir/10 text-noir";
  const muted = tone === "dark" ? "text-blanc/60 hover:text-blanc" : "text-gris hover:text-noir";
  const topLinks = nav.filter((item) => !item.mega_key);
  const megaLinks = nav.filter((item) => item.mega_key);

  return (
    <header className={`fixed top-0 z-50 w-full border-b ${bar}`}>
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Brand />

        <nav className="hidden items-center gap-1 md:flex">
          {topLinks.map((item) => (
            <Link
              key={item.id}
              to={internalHref(item.href)}
              className={`kicker px-3 py-2 ${muted}`}
            >
              {item.label}
            </Link>
          ))}
          {megaLinks.map((item) => (
            <div
              key={item.id}
              className="relative"
              onMouseEnter={() => setOpen(item.mega_key ?? null)}
              onMouseLeave={() => setOpen((current) => (current === item.mega_key ? null : current))}
            >
              <button
                type="button"
                className={`kicker flex items-center gap-1 px-3 py-2 ${open === item.mega_key ? "text-noir" : muted}`}
                onFocus={() => setOpen(item.mega_key ?? null)}
                onBlur={() => setOpen(null)}
              >
                {item.label}
              </button>
              {open === item.mega_key && (
                <MegaMenu
                  links={nav.filter((l) => l.mega_key === item.mega_key)}
                  onNavigate={() => setOpen(null)}
                />
              )}
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Recherche"
            aria-expanded={search}
            onClick={() => setSearch((v) => !v)}
            className={`grid h-11 w-11 place-items-center rounded-full transition hover:bg-noir/5 ${muted}`}
          >
            <Search size={18} />
          </button>
          <Link to="/compte" className={`hidden items-center gap-1.5 kicker md:inline-flex ${muted}`}>
            Compte
          </Link>
          <button
            type="button"
            aria-label={mobile ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setMobile((v) => !v)}
            className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-noir/5 md:hidden"
          >
            {mobile ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {search && (
        <div className="absolute left-0 right-0 top-full border-b border-noir/10 bg-ivoire/98 backdrop-blur-xl md:hidden">
          <div className="shell py-4">
            <label className="flex items-center gap-3 border-b border-noir/15 pb-3">
              <Search size={18} className="text-gris" />
              <input
                autoFocus
                placeholder="Rechercher dans AIME"
                className="w-full bg-transparent text-base outline-none placeholder:text-gris"
              />
            </label>
          </div>
        </div>
      )}

      {mobile && (
        <nav className="border-t border-noir/10 bg-ivoire/98 px-5 py-6 backdrop-blur-xl md:hidden">
          <div className="grid gap-1">
            {nav.map((item) => (
              <Link
                key={item.id}
                to={internalHref(item.href)}
                onClick={() => setMobile(false)}
                className="kicker flex items-center justify-between border-b border-noir/8 py-3 text-encre"
              >
                {item.label}
                <ArrowUpRight size={15} className="text-gris" />
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter({ projects }: { projects?: Project[] }) {
  return (
    <footer className="bg-noir text-blanc">
      <div className="shell">
        <div className="grid gap-10 border-b border-blanc/15 py-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-3xl font-semibold tracking-tight">AIME®</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-blanc/60">
              Architecture Intelligente de la Mémoire Ensemble.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-blanc/70">
              Moins de complexité.
              <br />
              Plus de temps pour vivre.
            </p>
          </div>
          <div className="md:col-span-3 md:col-start-8">
            <p className="kicker text-blanc/40">Naviguer</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li><Link to="/aime-os" className="text-blanc/75 transition hover:text-blanc">AIME OS</Link></li>
              <li><Link to="/technologies" className="text-blanc/75 transition hover:text-blanc">Technologies</Link></li>
              <li><Link to="/artothèque" className="text-blanc/75 transition hover:text-blanc">Artothèque</Link></li>
              <li><Link to="/metiers" className="text-blanc/75 transition hover:text-blanc">Métiers</Link></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <p className="kicker text-blanc/40">Atelier</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li><Link to="/manifeste" className="text-blanc/75 transition hover:text-blanc">Manifeste</Link></li>
              <li><Link to="/assistance" className="text-blanc/75 transition hover:text-blanc">Assistance</Link></li>
              <li><Link to="/atelier" className="text-blanc/75 transition hover:text-blanc">Atelier privé</Link></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 py-6 text-blanc/50 md:flex-row">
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
  video,
}: {
  src?: string;
  alt: string;
  ratio?: string;
  label?: string;
  video?: string;
}) {
  const embed = video ? videoEmbedSrc(video) : null;
  const direct = video ? isDirectVideo(video) : false;
  return (
    <div className={`relative overflow-hidden bg-voile ${ratio}`}>
      {embed ? (
        <iframe src={embed} title={alt} className="pointer-events-none h-full w-full" allow="autoplay; encrypted-media" />
      ) : direct && video ? (
        <video src={video} className="h-full w-full object-cover" autoPlay muted loop playsInline />
      ) : src ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex h-full min-h-40 items-end p-5">
          <span className="kicker text-gris">{label ?? "Image à ajouter dans l’atelier"}</span>
        </div>
      )}
    </div>
  );
}

/** Secondary sticky sub-nav for creation pages (§6). */
export function SubNav({ items, active }: { items: { id: string; label: string }[]; active?: string }) {
  return (
    <div className="sticky top-16 z-30 border-b border-noir/8 bg-ivoire/90 backdrop-blur-xl">
      <div className="shell flex gap-1 overflow-x-auto thin-scroll">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`kicker whitespace-nowrap px-3 py-4 transition ${
              active === item.id ? "text-noir" : "text-gris hover:text-noir"
            }`}
          >
            {item.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export function PageShell({ children, bg = "bg-ivoire" }: { children: ReactNode; bg?: string }) {
  return (
    <div className={`min-h-screen ${bg}`}>
      <SiteHeader />
      <main className="pt-16">{children}</main>
      <SiteFooter />
    </div>
  );
}
