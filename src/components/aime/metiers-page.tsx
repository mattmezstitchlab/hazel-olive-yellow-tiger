import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { MÉTIERS } from "@/lib/atelier/constants";
import { SiteFooter, SiteHeader } from "./chrome";
import { Reveal } from "./reveal";

export type MetiersConfig = { slug: string; label: string; need: string; tools: string[] }[];

/** Parse the admin-managed `metiers_config` JSON; fall back to the curated constant. */
export function resolveMetiers(content: Record<string, string>): MetiersConfig {
  const raw = content.metiers_config ?? "";
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((m): m is MetiersConfig[number] => Boolean(m) && typeof m === "object" && typeof (m as { label?: unknown }).label === "string")
          .map((m) => {
            const item = m as { slug?: string; label: string; need?: string; tools?: unknown };
            return {
              slug: slugifyMetier(item.slug || item.label),
              label: item.label,
              need: item.need ?? "",
              tools: Array.isArray(item.tools) ? item.tools.map((t) => String(t)) : [],
            };
          });
      }
    } catch {
      /* fall through to the curated constant */
    }
  }
  return MÉTIERS.map((m) => ({ ...m }));
}

function slugifyMetier(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function MetiersIndexPage({ metiers }: { metiers: MetiersConfig }) {
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell pb-10 pt-16 md:pt-24">
          <Reveal>
            <span className="eyebrow text-intelligente">Métiers</span>
            <h1 className="mt-6 max-w-5xl text-display">Retrouvez votre quotidien.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-encre">
              Chaque métier reconnaît ses besoins et les outils AIME qui y répondent — réellement disponibles ou envisagés. Trouvez votre place, puis imaginez votre bureau.
            </p>
          </Reveal>
        </div>

        <div className="shell-narrow grid gap-px pb-24 sm:grid-cols-2">
          {metiers.map((metier, index) => (
            <Reveal key={metier.slug}>
              <Link
                to="/metiers/$slug"
                params={{ slug: metier.slug }}
                className="group block bg-ivoire p-8 transition hover:bg-nacre"
              >
                <span className="eyebrow text-architecture">0{index + 1}</span>
                <h2 className="mt-5 text-2xl font-semibold tracking-tight">{metier.label}</h2>
                <p className="mt-4 text-base leading-relaxed text-encre">{metier.need}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {metier.tools.map((tool) => (
                    <span key={tool} className="rounded-full border border-noir/15 px-3 py-1 text-xs text-gris">{tool}</span>
                  ))}
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 kicker text-noir">
                  Voir la page <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="shell pb-24">
          <Reveal className="flex flex-wrap items-center justify-between gap-6 border-t border-noir/12 pt-10">
            <p className="max-w-md text-sm leading-relaxed text-gris">
              Les outils présentés sont ceux réellement disponibles ou envisagés. Aucune promesse n’est faite au-delà.
            </p>
            <a href="/aime-os?focus=bureau" className="press inline-flex h-11 items-center gap-2 bg-noir px-5 kicker text-ivoire">
              Imaginer mon bureau <ArrowUpRight size={14} />
            </a>
          </Reveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function MetiersDetailPage({ slug, metiers }: { slug: string; metiers: MetiersConfig }) {
  const metier = metiers.find((m) => m.slug === slug);
  if (!metier) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivoire px-6 text-center">
        <div>
          <p className="text-display">Métier introuvable.</p>
          <Link to="/metiers" className="mt-6 inline-block border-b border-noir pb-1">Retour aux métiers</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell pb-10 pt-16 md:pt-24">
          <Reveal>
            <Link to="/metiers" className="inline-flex items-center gap-2 text-sm text-gris hover:text-noir">← Tous les métiers</Link>
            <span className="mt-8 block eyebrow text-intelligente">Métier</span>
            <h1 className="mt-4 text-display">{metier.label}</h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-encre">{metier.need}</p>
          </Reveal>
        </div>

        <div className="shell-narrow pb-24">
          <Reveal className="grid gap-10 border-t border-noir/12 pt-12 md:grid-cols-12">
            <div className="md:col-span-6">
              <span className="eyebrow text-gris">Les besoins rencontrés</span>
              <p className="mt-5 text-lg leading-relaxed text-encre">{metier.need}</p>
              <p className="mt-6 text-base leading-relaxed text-gris">
                Chaque page explique les besoins rencontrés et présente les outils pertinents réellement disponibles ou envisagés.
              </p>
            </div>
            <div className="md:col-span-5 md:col-start-8">
              <span className="eyebrow text-gris">Les outils pertinents</span>
              <ul className="mt-5 space-y-3">
                {metier.tools.map((tool) => (
                  <li key={tool} className="flex items-center justify-between rounded-xl border border-noir/12 bg-blanc/60 px-5 py-4">
                    <span className="text-base font-medium tracking-tight">{tool}</span>
                    <ArrowUpRight size={16} className="text-gris" />
                  </li>
                ))}
              </ul>
              <a href="/aime-os?focus=bureau" className="press mt-8 inline-flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
                Imaginer mon bureau <ArrowUpRight size={14} />
              </a>
            </div>
          </Reveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
