import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ARTO_ENTRIES, ARTO_MODALITÉS, ARTO_STATE_CLASS } from "@/lib/atelier/constants";
import type { Project } from "@/lib/atelier/types";
import { SiteFooter, SiteHeader } from "./chrome";
import { Reveal } from "./reveal";
import { CreationMosaic } from "./creation-mosaic";

const ENTRY_KINDS: Record<string, string[]> = {
  "Les visions": ["Hypothèse", "Recherche", "Concept"],
  "Les prototypes": ["Prototype", "Expérimentation", "À tester"],
  "Les réalisations": ["Disponible", "Développement"],
  "Les possibles": ["Proposition"],
};

function bucket(projects: Project[], statuses: string[]): Project[] {
  return projects.filter((p) => statuses.includes(p.status));
}

export function ArtothèquePage({ projects }: { projects: Project[] }) {
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell pb-10 pt-16 md:pt-24">
          <Reveal>
            <span className="eyebrow text-ensemble">Artothèque</span>
            <h1 className="mt-6 max-w-5xl text-display">Des créations qui évoluent avec vous.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-encre">
              Un catalogue vivant des créations numériques : visions, prototypes, réalisations, possibles. Chaque création porte son état réel et ses modalités d’accès.
            </p>
          </Reveal>
        </div>

        <div className="shell-narrow pb-24">
          {ARTO_ENTRIES.map((entry, index) => {
            const items = bucket(projects, ENTRY_KINDS[entry] ?? []);
            return (
              <section key={entry} id={entry} className="scroll-mt-24 py-14">
                <Reveal className="flex items-end justify-between gap-6 border-b border-noir/12 pb-6">
                  <div>
                    <span className="eyebrow text-architecture">0{index + 1} · {entry}</span>
                    <h2 className="mt-4 text-xl-display">{entry}</h2>
                  </div>
                  <span className="kicker text-gris">{items.length} création{items.length > 1 ? "s" : ""}</span>
                </Reveal>
                <div className="mt-10">
                  <CreationMosaic
                    projects={items}
                    empty={<p className="py-12 text-center text-sm text-gris">Rien de publié dans cette entrée pour l’instant.</p>}
                  />
                </div>
              </section>
            );
          })}
        </div>

        <div className="shell-narrow pb-24">
          <Reveal className="grid gap-10 border-t border-noir/12 pt-14 md:grid-cols-2">
            <div>
              <span className="eyebrow text-gris">Modalités d’accès</span>
              <h2 className="mt-5 text-xl-display">S’approprier une création.</h2>
              <p className="mt-5 text-base leading-relaxed text-encre">
                Chaque création peut être rendue accessible selon une modalité. Aucune modalité de paiement n’est activée sans configuration appropriée.
              </p>
              <ul className="mt-8 grid grid-cols-2 gap-3">
                {ARTO_MODALITÉS.map((m) => (
                  <li key={m} className="rounded-xl border border-noir/12 bg-blanc/60 px-4 py-3 text-sm">{m}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="eyebrow text-gris">Estimations & financements</span>
              <h2 className="mt-5 text-xl-display">Ce qui est documenté, et ce qui est réel.</h2>
              <p className="mt-5 text-base leading-relaxed text-encre">
                Les estimations, leurs méthodes de calcul, les coûts de réalisation, les objectifs et les financements confirmés sont fields administrables sur chaque fiche. Les estimations ne sont jamais confondues avec des prix réels, et aucun contributeur ou montant collecté n’est inventé.
              </p>
              <p className="mt-6 kicker text-gris">
                Les chiffres affichés sur une fiche proviennent de l’atelier. En l’absence de configuration, rien n’est affiché.
              </p>
              <a href="/#participer" className="press mt-8 inline-flex h-12 items-center gap-2 border border-noir/30 px-5 kicker">
                Contribuer <ArrowUpRight size={15} />
              </a>
            </div>
          </Reveal>
        </div>

        <StateLegend projects={projects} />
      </main>
      <SiteFooter />
    </div>
  );
}

function StateLegend({ projects }: { projects: Project[] }) {
  const states = Array.from(new Set(projects.map((p) => p.status)));
  return (
    <div className="shell pb-24">
      <Reveal className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-noir/12 pt-8">
        <span className="kicker text-gris">États des créations</span>
        {states.map((state) => (
          <span key={state} className="flex items-center gap-2 text-sm text-encre">
            <span className={`h-2 w-2 rounded-full ${ARTO_STATE_CLASS[state] ?? "bg-gris"}`} />
            {state}
          </span>
        ))}
      </Reveal>
    </div>
  );
}
