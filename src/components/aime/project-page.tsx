import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ExternalLink, Share2 } from "lucide-react";
import { STATUS_CLASS } from "@/lib/atelier/constants";
import type { Project } from "@/lib/atelier/types";
import { SiteFooter, SiteHeader } from "./chrome";

const BLOCKS: [keyof Project["content"], string][] = [
  ["context", "Contexte & problématique"],
  ["process", "Hypothèse & processus créatif"],
  ["mechanism", "Mécanisme imaginé"],
  ["limits", "Résultats observés & limites"],
  ["next", "Prochaines étapes"],
  ["skills", "Compétences recherchées"],
];

function videoEmbedSrc(url: string): string | null {
  if (!url) return null;
  // YouTube
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1&mute=1&loop=1&playlist=${yt[1]}&controls=0&rel=0`;
  // Vimeo
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1&muted=1&loop=1&background=1`;
  // Google Drive file
  const gd = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (gd) return `https://drive.google.com/file/d/${gd[1]}/preview`;
  return null;
}

function isDirectVideo(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?|$)/i.test(url) || url.includes("drive.google.com/uc");
}

export function ProjectPage({ project }: { project: Project | null }) {
  if (!project) {
    return (
      <div className="grid min-h-screen place-items-center bg-blanc px-6 text-center">
        <div>
          <p className="text-display">Projet introuvable.</p>
          <Link to="/" className="mt-6 inline-block border-b border-noir pb-1">
            Retour à AIME
          </Link>
        </div>
      </div>
    );
  }
  const content = project.content ?? {};
  const share = async () => {
    const url = `${window.location.origin}/projet/${project.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: project.title, url });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        window.alert("Lien copié.");
      } else window.prompt("Copier le lien", url);
    } catch (error) {
      if ((error as { name?: string })?.name !== "AbortError") window.prompt("Copier le lien", url);
    }
  };
  const ratio = project.size === "portrait" ? "ratio-portrait" : project.size === "full" ? "ratio-full" : "ratio-wide";
  return (
    <>
      <SiteHeader />
      <main className="bg-blanc pb-24 pt-24">
        <div className="shell">
          <div className="flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2 text-sm">
              ← Recherches
            </Link>
            <button type="button" onClick={() => void share()} aria-label="Partager le projet" className="grid h-11 w-11 place-items-center">
              <Share2 size={18} />
            </button>
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-3 text-gris">
            <span className="kicker">{project.category}</span>
            <span className={`h-2 w-2 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}`} />
            <span className="kicker">{project.status}</span>
            <span className="kicker">{project.year}</span>
          </div>
          <h1 className="mt-6 max-w-5xl text-xxl">{project.title}</h1>
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-gris">{project.description}</p>
          <div className={`mt-14 overflow-hidden bg-voile ${ratio}`}>
            {content.video && (videoEmbedSrc(content.video) || isDirectVideo(content.video)) ? (
              videoEmbedSrc(content.video) ? (
                <iframe
                  src={videoEmbedSrc(content.video)!}
                  title={project.title}
                  className="h-full w-full pointer-events-none"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                />
              ) : (
                <video
                  src={content.video}
                  className="h-full w-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              )
            ) : project.image_url ? (
              <img src={project.image_url} alt={project.title} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full min-h-64 place-items-center px-8 text-center">
                <span className="text-4xl font-light tracking-tight text-noir/20 md:text-6xl">{project.title}</span>
              </div>
            )}
          </div>
          {Array.isArray(content.gallery) && content.gallery.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
              {content.gallery.map((url, index) => (
                <img key={`${url}-${index}`} src={url} alt={`${project.title} — archive ${index + 1}`} className="ratio-wide w-full object-cover" />
              ))}
            </div>
          )}
          <div className="mx-auto mt-16 grid max-w-5xl gap-12 md:grid-cols-2">
            {BLOCKS.map(([key, title]) => {
              const value = content[key];
              if (typeof value !== "string" || !value.trim()) return null;
              return (
                <section key={key}>
                  <h2 className="kicker text-gris">{title}</h2>
                  <p className="mt-4 whitespace-pre-line text-lg leading-relaxed">{value}</p>
                </section>
              );
            })}
          </div>
          {content.video && !(videoEmbedSrc(content.video) || isDirectVideo(content.video)) && (
            <a href={content.video} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 border-b border-noir pb-1 text-sm">
              Voir la vidéo <ExternalLink size={15} />
            </a>
          )}
          {content.link && (
            <a href={content.link} target="_blank" rel="noreferrer" className="mt-14 inline-flex items-center gap-2 border-b border-noir pb-1 text-sm">
              Explorer le prototype <ExternalLink size={15} />
            </a>
          )}
          <div className="mt-20 border-t border-noir/15 pt-8">
            <p className="kicker text-gris">Contribuer à cette recherche</p>
            <a href="/#participer" className="mt-4 inline-flex items-center gap-2 text-2xl hover:opacity-60">
              Participer <ArrowUpRight />
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
