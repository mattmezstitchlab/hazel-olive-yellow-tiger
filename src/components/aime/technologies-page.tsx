import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { TECH_STATE_CLASS } from "@/lib/atelier/constants";
import type { Technology } from "@/lib/atelier/types";
import { SiteFooter, SiteHeader } from "./chrome";
import { Reveal } from "./reveal";

export function TechnologiesPage({ technologies }: { technologies: Technology[] }) {
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell pb-12 pt-16 md:pt-24">
          <Reveal>
            <span className="eyebrow text-architecture">Technologies AIME</span>
            <h1 className="mt-6 max-w-5xl text-display">Toute cette intelligence. En toute simplicité.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-encre">
              Les moteurs et recherches AIME, présentés avec leur principe, leur utilité, leur fonctionnement et leur état réel de développement. Aucune performance n’est inventée.
            </p>
          </Reveal>
        </div>

        <div className="shell-narrow space-y-px pb-24">
          {technologies.map((tech) => (
            <Reveal key={tech.id}>
              <article
                id={tech.slug}
                className="scroll-mt-24 border-b border-noir/12 py-14"
              >
                <div className="grid gap-10 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <div className="flex items-center gap-3">
                      <span className="h-3 w-3 rounded-full" style={{ background: tech.color }} />
                      <span className={`h-2 w-2 rounded-full ${TECH_STATE_CLASS[tech.development_state] ?? "bg-gris"}`} />
                      <span className="kicker text-gris">{tech.category}</span>
                    </div>
                    <h2 className="mt-5 text-xl-display" style={{ color: tech.color }}>{tech.name}</h2>
                    <p className="mt-3 text-base font-light text-encre">{tech.tagline}</p>
                    <p className="mt-4 kicker text-gris">
  État : <span className="text-noir">{tech.development_state}</span>
                    </p>
                    {tech.applications.length > 0 && (
                      <p className="mt-4 kicker text-gris">Applications : {tech.applications.join(", ")}</p>
                    )}
                  </div>
                  <div className="md:col-span-8 md:col-start-6">
                    <Field label="Le principe" value={tech.principle} />
                    <Field label="L’utilité" value={tech.utility} />
                    <Field label="Le fonctionnement" value={tech.mechanism} />
                    {tech.limits && <Field label="Les limites" value={tech.limits} />}
                    {tech.demo && (
                      <a href={tech.demo} target="_blank" rel="noreferrer" className="press mt-6 inline-flex h-11 items-center gap-2 border border-noir/30 px-4 kicker">
                        Démonstration <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="shell pb-24">
          <Reveal className="flex flex-wrap items-center justify-between gap-6 border-t border-noir/12 pt-10">
            <p className="max-w-md text-sm leading-relaxed text-gris">
              Ces technologies sont présentées comme des recherches en cours. Leur état reflète leur développement réel.
            </p>
            <Link to="/" className="press inline-flex h-11 items-center gap-2 bg-noir px-5 kicker text-ivoire">
              Retour au sommaire <ArrowUpRight size={14} />
            </Link>
          </Reveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  if (!value || !value.trim()) return null;
  return (
    <div className="mt-8">
      <p className="kicker text-gris">{label}</p>
      <p className="mt-3 max-w-2xl whitespace-pre-line text-base leading-relaxed text-encre">{value}</p>
    </div>
  );
}
