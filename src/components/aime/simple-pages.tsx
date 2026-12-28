import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, LogOut } from "lucide-react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { signOut } from "@/lib/auth/client";
import { isOwnerEmail } from "@/lib/atelier/constants";
import type { Page, PageBlock, Project, Technology } from "@/lib/atelier/types";
import { SiteFooter, SiteHeader } from "./chrome";
import { Reveal } from "./reveal";
import { CreationMosaic } from "./creation-mosaic";

export function ApplicationsPage({ projects }: { projects: Project[] }) {
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell pb-10 pt-16 md:pt-24">
          <Reveal>
            <span className="eyebrow text-architecture">Applications</span>
            <h1 className="mt-6 max-w-5xl text-display">Des applications qui évoluent avec vous.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-encre">
              Un ensemble d’applications et de créations, présentées comme des objets éditoriaux. Chaque application possède son état de développement et son lien de découverte.
            </p>
          </Reveal>
        </div>
        <div className="shell pb-24">
          <CreationMosaic projects={projects} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ManifestePage({ content }: { content: Record<string, string> }) {
  const manifesto = content.manifesto || "";
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell-narrow py-20 md:py-32">
          <Reveal>
            <span className="eyebrow text-memoire">Manifeste</span>
            <h1 className="mt-6 max-w-4xl text-display whitespace-pre-line">{content.manifesto_title}</h1>
            {content.portrait_image && (
              <img src={content.portrait_image} alt="Portrait de Matthieu Lecointre" className="mt-12 ratio-portrait w-40 object-cover grayscale" />
            )}
            <div className="mt-12 max-w-2xl space-y-6 text-lg leading-relaxed text-encre">
              {manifesto.split("\n\n").map((para, i) => (
                <p key={i} className="whitespace-pre-line">{para}</p>
              ))}
            </div>
            {content.manifesto_quote && (
              <blockquote className="mt-16 border-l-2 border-architecture pl-6">
                <p className="text-2xl font-light leading-tight tracking-tight md:text-4xl">{content.manifesto_quote}</p>
                <cite className="mt-5 block kicker text-gris not-italic">Notes de recherche, AIME</cite>
              </blockquote>
            )}
          </Reveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function AssistancePage() {
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell-narrow py-20 md:py-32">
          <Reveal>
            <span className="eyebrow text-intelligente">Assistance</span>
            <h1 className="mt-6 text-display">Des réponses, sans détour.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-encre">
              Que vous souhaitiez collaborer, tester un prototype, proposer une problématique ou simplement échanger, l’assistance AIME vous oriente.
            </p>
          </Reveal>
          <Reveal stagger className="mt-16 grid gap-4 sm:grid-cols-2">
            {[
              ["Proposer une collaboration", "Une idée de projet ? Envoyez-la pour qu’elle arrive dans l’atelier."],
              ["Tester un prototype", "Certaines créations sont à tester : dites-nous ce que vous en pensez."],
              ["Apporter une compétence", "Architecture, design, écriture, musique : une compétence est toujours utile."],
              ["Signaler un problème", "Une interface, un média, un lien : signalez-le pour qu’il soit corrigé."],
            ].map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-noir/12 bg-blanc/60 p-7">
                <h2 className="text-lg font-medium tracking-tight">{title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-gris">{body}</p>
              </div>
            ))}
          </Reveal>
          <div className="mt-12">
            <a href="/#participer" className="press inline-flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
              Écrire à l’atelier <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function RecherchePage({ projects, technologies }: { projects: Project[]; technologies: Technology[] }) {
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell-narrow py-20 md:py-28">
          <Reveal>
            <span className="eyebrow text-ensemble">Recherche</span>
            <h1 className="mt-6 text-display">Explorer la recherche ouverte.</h1>
            <label className="mt-8 block w-full border-b border-noir/20 pb-3">
              <span className="kicker text-gris">Rechercher</span>
              <input autoFocus placeholder="Créations, technologies, mots-clés" className="mt-2 w-full bg-transparent text-lg outline-none placeholder:text-gris/60 focus:border-architecture" />
            </label>
          </Reveal>
          <div className="mt-12 space-y-14">
            <section>
              <span className="eyebrow text-architecture">Créations</span>
              <div className="mt-6">
                <CreationMosaic projects={projects} />
              </div>
            </section>
            <section className="border-t border-noir/12 pt-12">
              <span className="eyebrow text-intelligente">Technologies</span>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {technologies.map((tech) => (
                  <Link key={tech.id} to="/technologies" className="flex items-center justify-between rounded-2xl border border-noir/12 bg-blanc/60 p-6">
                    <div className="flex items-center gap-3">
                      <span className="h-3 w-3 rounded-full" style={{ background: tech.color }} />
                      <div>
                        <p className="font-medium tracking-tight">{tech.name}</p>
                        <p className="text-sm text-gris">{tech.tagline}</p>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="text-gris" />
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ComptePage() {
  const { user, isPending } = useCurrentUserState();
  const navigate = useNavigate();
  const owner = isOwnerEmail(user?.primaryEmail);
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell-narrow py-20 md:py-32">
          <Reveal className="max-w-lg">
            <span className="eyebrow text-architecture">Compte</span>
            <h1 className="mt-6 text-display">Votre espace AIME.</h1>
            {isPending ? (
              <p className="mt-6 text-base text-gris">Vérification du compte…</p>
            ) : user ? (
              <>
                <p className="mt-6 text-lg leading-relaxed text-encre">
                  Connecté en tant que <span className="font-medium">{user.displayName || user.primaryEmail}</span>.
                  {owner && <span className="text-architecture"> Ce compte est autorisé pour l’atelier.</span>}
                </p>
                {owner && (
                  <Link to="/atelier" className="press mt-8 inline-flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
                    Ouvrir l’atelier <ArrowUpRight size={15} />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void signOut("/").catch(() => undefined).finally(() => void navigate({ to: "/" }))}
                  className="press mt-4 inline-flex h-11 items-center gap-2 border border-noir/30 px-4 kicker"
                >
                  <LogOut size={15} /> Déconnexion
                </button>
              </>
            ) : (
              <>
                <p className="mt-6 text-lg leading-relaxed text-encre">
                  Connectez-vous pour accéder à l’atelier privé et gérer le site.
                </p>
                <Link to="/login" className="press mt-8 inline-flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
                  Se connecter <ArrowUpRight size={15} />
                </Link>
              </>
            )}
          </Reveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

/** Renders an admin-managed page's ordered blocks (§6). Empty blocks never show. */
export function PageRenderer({ page }: { page: Page }) {
  return (
    <div className="min-h-screen bg-ivoire">
      <SiteHeader />
      <main className="pt-16">
        <div className="shell-narrow py-16 md:py-24">
          <Reveal>
            <span className="eyebrow text-architecture">Page</span>
            <h1 className="mt-6 text-display">{page.title}</h1>
            {page.subtitle && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-encre">{page.subtitle}</p>}
          </Reveal>
          <div className="mt-16 space-y-16">
            {page.blocks.map((block, index) => {
              const rendered = renderBlock(block);
              if (!rendered) return null;
              return (
                <Reveal key={`${block.type}-${index}`}>
                  {rendered}
                </Reveal>
              );
            })}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function renderBlock(block: PageBlock) {
  const body = block.body ?? "";
  const title = block.title ?? "";
  switch (block.type) {
    case "heading":
      return title ? <h2 className="text-xl-display">{title}</h2> : null;
    case "text":
      return body ? <p className="max-w-3xl whitespace-pre-line leading-relaxed text-encre">{body}</p> : null;
    case "image":
      return block.image ? (
        <div className="overflow-hidden rounded-2xl bg-voile ratio-3-2">
          <img src={block.image} alt={title || "Image"} className="h-full w-full object-cover" loading="lazy" />
        </div>
      ) : null;
    case "video":
      return block.video ? (
        <div className="overflow-hidden rounded-2xl bg-voile ratio-wide">
          <iframe src={block.video} title={title || "Vidéo"} className="h-full w-full" allow="autoplay; encrypted-media" allowFullScreen />
        </div>
      ) : null;
    case "gallery":
      return block.items && block.items.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {block.items.map((url, i) => (
            <img key={`${url}-${i}`} src={url} alt={`${title} — ${i + 1}`} className="ratio-wide w-full object-cover" loading="lazy" />
          ))}
        </div>
      ) : null;
    case "features":
      return block.items && block.items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {block.items.map((item, i) => (
            <div key={i} className="rounded-2xl border border-noir/12 bg-blanc/60 p-6">
              <p className="text-lg font-medium tracking-tight">{item}</p>
            </div>
          ))}
        </div>
      ) : null;
    case "link":
      return block.link ? (
        <a href={block.link} target="_blank" rel="noreferrer" className="press inline-flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
          {title || "Lien"} <ArrowUpRight size={15} />
        </a>
      ) : null;
    default:
      return null;
  }
}
