import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ExternalLink, Share2 } from "lucide-react";
import { STATUS_CLASS } from "@/lib/atelier/constants";
import type { Project } from "@/lib/atelier/types";
import { isDirectVideo, videoEmbedSrc } from "./media";
import { SiteFooter, SiteHeader, SubNav } from "./chrome";
import { Reveal } from "./reveal";

const NAV = [
  { id: "presentation", label: "Présentation" },
  { id: "fonctionnalites", label: "Fonctionnalités" },
  { id: "technologies", label: "Technologies" },
  { id: "evolution", label: "Évolution" },
  { id: "essayer", label: "Essayer" },
];

function Block({ id, kicker, title, children }: { id: string; kicker: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32">
      <Reveal>
        <p className="eyebrow text-architecture">{kicker}</p>
        <h2 className="mt-4 text-xl-display">{title}</h2>
        <div className="mt-8">{children}</div>
      </Reveal>
    </section>
  );
}

function TextBlock({ value, className = "" }: { value: string; className?: string }) {
  if (!value || !value.trim()) return null;
  return <p className={`whitespace-pre-line max-w-3xl leading-relaxed ${className}`}>{value}</p>;
}

export function ProjectPage({ project }: { project: Project | null }) {
  if (!project) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivoire px-6 text-center">
        <div>
          <p className="text-display">Création introuvable.</p>
          <Link to="/" className="mt-6 inline-block border-b border-noir pb-1">Retour à AIME</Link>
        </div>
      </div>
    );
  }
  const c = project.content ?? {};
  const share = async () => {
    const url = `${window.location.origin}/projet/${project.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: project.title, url });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        window.alert("Lien copié.");
      } else {
        window.prompt("Copier le lien", url);
      }
    } catch (error) {
      if ((error as { name?: string })?.name !== "AbortError") window.prompt("Copier le lien", url);
    }
  };

  const heroEmbed = c.video ? videoEmbedSrc(c.video) : null;
  const heroDirect = c.video ? isDirectVideo(c.video) : false;
  const ratio = project.size === "portrait" ? "ratio-portrait" : project.size === "full" ? "ratio-full" : project.size === "small" ? "ratio-3-2" : "ratio-wide";
  const gallery = Array.isArray(c.gallery) ? c.gallery.filter(Boolean) : [];

  return (
    <>
      <SiteHeader />
      <main className="bg-ivoire pb-24">
        <div className="shell pt-16">
          <div className="flex items-center justify-between">
            <Link to="/artothèque" className="inline-flex items-center gap-2 text-sm text-gris hover:text-noir">← Artothèque</Link>
            <button type="button" onClick={() => void share()} aria-label="Partager la création" className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-noir/5">
              <Share2 size={18} />
            </button>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-gris">
            <span className="kicker">{project.category}</span>
            <span className={`h-2 w-2 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}`} />
            <span className="kicker">{project.status}</span>
            <span className="kicker">{project.year}</span>
          </div>
          <h1 className="mt-6 max-w-6xl text-display">{project.title}</h1>
          <p className="mt-6 max-w-3xl text-xl leading-relaxed text-encre">{project.description}</p>
        </div>

        <div className={`mt-10 overflow-hidden bg-voile ${ratio}`}>
          {c.video && (heroEmbed || heroDirect) ? (
            heroEmbed ? (
              <iframe src={heroEmbed} title={project.title} className="h-full w-full pointer-events-none" allow="autoplay; encrypted-media" allowFullScreen />
            ) : (
              <video src={c.video} className="h-full w-full object-cover" autoPlay muted loop playsInline />
            )
          ) : project.image_url ? (
            <img src={project.image_url} alt={project.title} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full min-h-64 place-items-center px-8 text-center">
              <span className="text-4xl font-light tracking-tight text-noir/20 md:text-6xl">{project.title}</span>
            </div>
          )}
        </div>

        <div className="shell mt-16">
          <SubNav items={NAV} />
        </div>

        <div className="shell mt-16 grid gap-16 md:grid-cols-12">
          <div className="md:col-span-8 md:col-start-3">
            <Block id="presentation" kicker="Présentation" title="Le geste, la forme, le besoin.">
              <TextBlock value={c.vision || c.context || ""} className="text-lg" />
              <TextBlock value={c.problématique || ""} className="mt-8 text-base text-gris" />
            </Block>

            {(c.fonctionnalités || c.mechanism || c.process) && (
              <Block id="fonctionnalites" kicker="Fonctionnalités" title="Ce que la forme propose.">
                <TextBlock value={c.fonctionnalités || c.process || ""} className="text-lg" />
                {c.mechanism && <TextBlock value={c.mechanism} className="mt-8 text-base text-gris" />}
              </Block>
            )}

            {c.technologies && (
              <Block id="technologies" kicker="Technologies" title="Les moteurs en jeu.">
                <TextBlock value={c.technologies} className="text-lg" />
                {c.comparaison && <TextBlock value={c.comparaison} className="mt-8 text-base text-gris" />}
              </Block>
            )}

            {(c.évolution || c.historique || c.next || c.limits) && (
              <Block id="evolution" kicker="Évolution" title="Où cela en est, et vers quoi.">
                <TextBlock value={c.évolution || c.next || ""} className="text-lg" />
                {c.historique && <TextBlock value={c.historique} className="mt-8 text-base text-gris" />}
                {c.limits && <TextBlock value={c.limits} className="mt-8 text-base text-gris" />}
              </Block>
            )}

            {(c.estimation || c.objectif) && (
              <Block id="estimation" kicker="Estimation documentée" title="Ce que cela coûte, et pourquoi.">
                <p className="kicker text-gris">Les estimations sont documentées ; elles ne sont pas des prix confirmés.</p>
                <TextBlock value={c.estimation || ""} className="mt-4 text-base" />
                {c.objectif && <TextBlock value={c.objectif} className="mt-6 text-base text-gris" />}
              </Block>
            )}

            {c.faq && (
              <Block id="faq" kicker="Questions fréquentes" title="Ce qu’on se demande.">
                <TextBlock value={c.faq} className="text-base" />
              </Block>
            )}

            {c.skills && (
              <Block id="competences" kicker="Compétences recherchées" title="À composer ensemble.">
                <TextBlock value={c.skills} className="text-lg" />
              </Block>
            )}

            {gallery.length > 0 && (
              <Block id="galerie" kicker="Galerie" title="Archives et états.">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {gallery.map((url, index) => (
                    <img key={`${url}-${index}`} src={url} alt={`${project.title} — archive ${index + 1}`} className="ratio-wide w-full object-cover" loading="lazy" />
                  ))}
                </div>
              </Block>
            )}

            <Block id="essayer" kicker="Essayer" title="Passer à l’action.">
              <div className="flex flex-wrap gap-3">
                {c.link && (
                  <a href={c.link} target="_blank" rel="noreferrer" className="press inline-flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
                    Explorer le prototype <ExternalLink size={15} />
                  </a>
                )}
                <a href="/#participer" className="press inline-flex h-12 items-center gap-2 border border-noir/30 px-5 kicker">
                  Participer <ArrowUpRight size={15} />
                </a>
              </div>
              {c.video && !(heroEmbed || heroDirect) && (
                <a href={c.video} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 border-b border-noir pb-1 text-sm">
                  Voir la vidéo <ExternalLink size={15} />
                </a>
              )}
            </Block>
          </div>
        </div>

        <div className="shell mt-24 border-t border-noir/12 pt-10">
          <p className="kicker text-gris">Contribuer à cette création</p>
          <a href="/#participer" className="mt-4 inline-flex items-center gap-2 text-2xl hover:opacity-60">
            Participer <ArrowUpRight />
          </a>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
