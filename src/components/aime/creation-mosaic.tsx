import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { STATUS_CLASS } from "@/lib/atelier/constants";
import type { Project } from "@/lib/atelier/types";
import { isDirectVideo, videoEmbedSrc } from "./media";
import { Reveal } from "./reveal";

/** A single creation tile — video (silent preview), image, or typographic. */
function Tile({ project, span }: { project: Project; span: string }) {
  const video = project.content?.video;
  const embed = video ? videoEmbedSrc(video) : null;
  const direct = video ? isDirectVideo(video) : false;
  return (
    <Link
      to="/projet/$slug"
      params={{ slug: project.slug }}
      className={`group block overflow-hidden rounded-2xl bg-voile ${span} text-left`}
    >
      <div className="relative ratio-square w-full overflow-hidden">
        {embed ? (
          <iframe src={embed} title={project.title} className="pointer-events-none h-full w-full" allow="autoplay; encrypted-media" />
        ) : direct && video ? (
          <video src={video} className="h-full w-full object-cover" autoPlay muted loop playsInline />
        ) : project.image_url ? (
          <img src={project.image_url} alt={project.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" loading="lazy" />
        ) : (
          <div className="grid h-full place-items-center p-6 text-center">
            <span className="text-2xl font-light tracking-tight text-noir/25">{project.title}</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-ivoire/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] backdrop-blur">{project.category}</span>
          {project.content?.video && (
            <span className="grid h-5 w-5 place-items-center rounded-full bg-noir/70 text-[9px] text-ivoire backdrop-blur">▶</span>
          )}
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}`} />
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium tracking-tight md:text-base">{project.title}</h3>
            <p className="mt-0.5 kicker text-gris">{project.status} · {project.year}</p>
          </div>
          <ArrowUpRight size={15} className="mt-1 shrink-0 text-gris transition group-hover:text-noir" />
        </div>
      </div>
    </Link>
  );
}

/** Span map for the editorial bento mosaic (§5). */
function spanFor(project: Project, index: number): string {
  if (project.featured) return "md:col-span-8";
  if (project.size === "wide" || project.size === "full") return "md:col-span-8";
  if (project.size === "portrait") return "md:col-span-4";
  if (index % 3 === 0 && !project.featured) return "md:col-span-4";
  return "md:col-span-4";
}

export function CreationMosaic({ projects, empty }: { projects: Project[]; empty?: React.ReactNode }) {
  if (projects.length === 0) {
    return <div className="py-20 text-center text-sm text-gris">{empty ?? "Aucune création publiée pour le moment."}</div>;
  }
  return (
    <Reveal stagger className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
      {projects.map((project, index) => (
        <Tile key={project.id} project={project} span={spanFor(project, index)} />
      ))}
    </Reveal>
  );
}
