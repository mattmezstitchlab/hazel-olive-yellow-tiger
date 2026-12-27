import { useMemo, useState, type FormEvent } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Pencil, X } from "lucide-react";
import { CATEGORIES, CONTENT_KEYS, STATUS_CLASS, isOwnerEmail } from "@/lib/atelier/constants";
import { saveContents, sendContribution, submitPublicProject } from "@/lib/atelier/server";
import type { Project, PublicSite } from "@/lib/atelier/types";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { SiteFooter, SiteHeader } from "./chrome";
import { HeroBlock } from "./hero";
import { errorText } from "./media";

const SIZE_CLASS: Record<string, string> = {
  wide: "md:col-span-8",
  portrait: "md:col-span-4",
  square: "md:col-span-6",
  full: "md:col-span-12",
  small: "md:col-span-4",
};
const RATIO: Record<string, string> = {
  wide: "ratio-wide",
  portrait: "ratio-portrait",
  square: "ratio-square",
  full: "ratio-full",
  small: "ratio-square",
};

function videoEmbedSrc(url: string): string | null {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1&mute=1&loop=1&playlist=${yt[1]}&controls=0&rel=0`;
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1&muted=1&loop=1&background=1`;
  const gd = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (gd) return `https://drive.google.com/file/d/${gd[1]}/preview`;
  return null;
}

function isDirectVideo(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?|$)/i.test(url) || url.includes("drive.google.com/uc");
}

function Tile({ project, index }: { project: Project; index: number }) {
  const video = project.content?.video;
  const embed = video ? videoEmbedSrc(video) : null;
  const direct = video ? isDirectVideo(video) : false;
  return (
    <Link
      to="/projet/$slug"
      params={{ slug: project.slug }}
      className={`group block text-left ${SIZE_CLASS[project.size] ?? "md:col-span-6"} ${index % 3 === 1 ? "md:mt-16" : ""}`}
    >
      <div className={`relative overflow-hidden bg-voile ${RATIO[project.size] ?? "ratio-square"}`}>
        {embed ? (
          <iframe src={embed} title={project.title} className="h-full w-full pointer-events-none" allow="autoplay; encrypted-media" />
        ) : direct && video ? (
          <video src={video} className="h-full w-full object-cover" autoPlay muted loop playsInline />
        ) : project.image_url ? (
          <img src={project.image_url} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]" />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center">
            <span className="text-3xl font-light tracking-tight text-noir/25 md:text-5xl">{project.title}</span>
          </div>
        )}
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full bg-blanc px-3 py-1.5 kicker">{project.category}</span>
          <span className={`h-2 w-2 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}`} title={project.status} />
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-medium tracking-tight md:text-2xl">{project.title}</h3>
          <p className="mt-1 kicker text-gris">
            {project.status} · {project.year}
          </p>
        </div>
        <ArrowUpRight className="mt-1 shrink-0 text-gris transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" size={18} />
      </div>
    </Link>
  );
}

export function Landing({ site }: { site: PublicSite }) {
  const router = useRouter();
  const { user, isPending } = useCurrentUserState();
  const owner = !isPending && isOwnerEmail(user?.primaryEmail);
  const [filter, setFilter] = useState("Tout");
  const [showFull, setShowFull] = useState(false);
  const [editing, setEditing] = useState(false);
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ name: "", email: "", skill: "", project: "", message: "", consent: false });
  const [formStatus, setFormStatus] = useState("");
  const [proposal, setProposal] = useState({
    name: "",
    email: "",
    title: "",
    category: "Expérimentations",
    year: String(new Date().getFullYear()),
    description: "",
    image_url: "",
    video: "",
  });
  const [proposalStatus, setProposalStatus] = useState("");
  const [proposalBusy, setProposalBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const content = site.content;
  const visible = useMemo(
    () => site.projects.filter((project) => filter === "Tout" || project.category === filter),
    [site.projects, filter],
  );
  const manifesto = content.manifesto || "";
  const excerpt = manifesto.split("\n\n").slice(0, 3).join("\n\n");

  const openEdit = (next: string) => {
    if (!owner || !editing) return;
    if (!CONTENT_KEYS.includes(next as (typeof CONTENT_KEYS)[number])) return;
    setKey(next);
    setValue(content[next] ?? "");
    setNotice("");
  };

  const saveInline = async () => {
    setBusy(true);
    setNotice("");
    try {
      await saveContents({ data: [{ key, value }] });
      setKey("");
      await router.invalidate();
    } catch (error) {
      setNotice(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const sendProposal = async (event: FormEvent) => {
    event.preventDefault();
    setProposalBusy(true);
    setProposalStatus("");
    try {
      await submitPublicProject({ data: proposal });
      setProposalStatus("Merci. Votre proposition a été transmise. Elle apparaîtra dans l’atelier pour validation.");
      setProposal({
        name: "",
        email: "",
        title: "",
        category: "Expérimentations",
        year: String(new Date().getFullYear()),
        description: "",
        image_url: "",
        video: "",
      });
    } catch (error) {
      setProposalStatus(errorText(error));
    } finally {
      setProposalBusy(false);
    }
  };
    event.preventDefault();
    setBusy(true);
    setFormStatus("");
    try {
      await sendContribution({ data: { ...form, consent: true } });
      setFormStatus("Merci. Votre message a bien été transmis, et reste privé.");
      setForm({ name: "", email: "", skill: "", project: "", message: "", consent: false });
    } catch (error) {
      setFormStatus(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={editing ? "editing" : ""}>
      <SiteHeader tone="light" />
      <main id="top">
        <HeroBlock content={content} editing={editing} onEdit={owner && editing ? openEdit : undefined} />

        <section id="manifeste" className="scroll-mt-20 py-24 md:py-36">
          <div className="shell">
            <div className="grid gap-14 md:grid-cols-12">
              <div className="md:col-span-3">
                <span className="kicker text-gris">01 / Manifeste</span>
                <div className="mt-8">
                  {content.portrait_image ? (
                    <img
                      src={content.portrait_image}
                      alt="Portrait de Matthieu Lecointre"
                      className="edit-target ratio-portrait w-full object-cover grayscale"
                      onClick={() => openEdit("portrait_image")}
                    />
                  ) : (
                    <div className="edit-target flex ratio-portrait w-full items-end bg-voile p-5" onClick={() => openEdit("portrait_image")}>
                      <span className="kicker text-gris">Portrait à ajouter dans l’atelier</span>
                    </div>
                  )}
                </div>
                <p className="mt-3 kicker text-gris">Matthieu Lecointre — recherche en cours</p>
              </div>
              <div className="md:col-span-8 md:col-start-5">
                <h2 className="edit-target text-display max-w-4xl whitespace-pre-line" onClick={() => openEdit("manifesto_title")}>
                  {content.manifesto_title}
                </h2>
                <div className="mt-10 max-w-2xl text-base leading-relaxed text-encre md:columns-2 md:text-sm md:leading-7">
                  <p className="whitespace-pre-line">{showFull ? manifesto : excerpt}</p>
                </div>
                <button type="button" className="mt-7 inline-flex items-center gap-3 border-b border-noir pb-2 kicker" onClick={() => setShowFull((v) => !v)}>
                  {showFull ? "Lire moins" : "Lire le manifeste intégral"}
                  <ChevronDown size={14} className={showFull ? "rotate-180" : ""} />
                </button>
                <blockquote className="mt-16 border-l border-noir pl-5 md:mt-24 md:pl-8">
                  <p className="edit-target max-w-4xl whitespace-pre-line text-3xl font-light leading-tight tracking-tight md:text-5xl" onClick={() => openEdit("manifesto_quote")}>
                    {content.manifesto_quote}
                  </p>
                  <cite className="mt-6 block kicker text-gris not-italic">Notes de recherche, AIME</cite>
                </blockquote>
              </div>
            </div>
          </div>
        </section>

        <section id="explorations" className="scroll-mt-20 bg-papier py-24 md:py-36">
          <div className="shell">
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div>
                <span className="kicker text-gris">02 / Recherches en cours</span>
                <h2 className="mt-5 text-xxl">
                  Ce que
                  <br className="hidden md:block" /> j’explore.
                </h2>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-gris">
                Des hypothèses, des essais, des idées qui prennent forme. Rien n’est définitif — tout peut être questionné.
              </p>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-5 gap-y-3 border-y border-noir/15 py-4">
              {["Tout", ...CATEGORIES].map((item) => (
                <button key={item} type="button" onClick={() => setFilter(item)} className={`kicker ${filter === item ? "text-noir" : "text-gris"}`}>
                  {item}
                  {filter === item && <span className="ml-1 text-mint">●</span>}
                </button>
              ))}
            </div>
            {visible.length === 0 ? (
              <p className="py-16 text-sm text-gris">Aucune recherche publiée dans cette catégorie.</p>
            ) : (
              <div className="mt-12 grid grid-cols-1 gap-x-5 gap-y-14 md:grid-cols-12 md:gap-y-20">
                {visible.map((project, index) => (
                  <Tile key={project.id} project={project} index={index} />
                ))}
              </div>
            )}
            <p className="mt-12 text-sm leading-relaxed text-gris">
              Les sujets présentés sont des pistes de recherche. Leur état est indiqué sans présumer de leur réalisation.
            </p>
          </div>
        </section>

        <section id="proposer" className="scroll-mt-20 py-24 md:py-36 bg-papier">
          <div className="shell">
            <div className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-5">
                <span className="kicker text-gris">03 / Proposer une recherche</span>
                <h2 className="mt-5 text-xxl">
                  Un projet
                  <br />
                  me concernant.
                </h2>
              </div>
              <p className="max-w-sm text-lg leading-relaxed md:col-span-5 md:col-start-8">
                Agents, collaborateurs, ou toute personne : proposez un projet lié à mon travail. Il arrivera dans l’atelier pour validation, sans accès direct.
              </p>
            </div>
            <form onSubmit={(e) => void sendProposal(e)} className="mt-14 max-w-2xl space-y-5 border-t border-noir/15 pt-10">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="kicker">
                  Votre nom
                  <input required value={proposal.name} onChange={(e) => setProposal({ ...proposal, name: e.target.value })} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-mint" />
                </label>
                <label className="kicker">
                  E-mail
                  <input required type="email" value={proposal.email} onChange={(e) => setProposal({ ...proposal, email: e.target.value })} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-mint" />
                </label>
              </div>
              <label className="kicker">
                Titre du projet
                <input required value={proposal.title} onChange={(e) => setProposal({ ...proposal, title: e.target.value })} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-mint" />
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="kicker">
                  Catégorie
                  <select value={proposal.category} onChange={(e) => setProposal({ ...proposal, category: e.target.value })} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none">
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label className="kicker">
                  Année
                  <input value={proposal.year} onChange={(e) => setProposal({ ...proposal, year: e.target.value })} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-mint" />
                </label>
              </div>
              <label className="kicker">
                Présentation
                <textarea value={proposal.description} onChange={(e) => setProposal({ ...proposal, description: e.target.value })} rows={4} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-mint" />
              </label>
              <label className="kicker">
                Image (URL https)
                <input value={proposal.image_url} onChange={(e) => setProposal({ ...proposal, image_url: e.target.value })} placeholder="https://" className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-mint" />
              </label>
              <label className="kicker">
                Vidéo (YouTube, Vimeo, Drive ou .mp4)
                <input value={proposal.video} onChange={(e) => setProposal({ ...proposal, video: e.target.value })} placeholder="https://" className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-mint" />
              </label>
              <button disabled={proposalBusy} className="mt-4 flex h-12 items-center gap-2 bg-noir px-6 kicker text-blanc disabled:opacity-50">
                Envoyer la proposition
              </button>
              {proposalStatus && <p className="text-sm text-gris">{proposalStatus}</p>}
            </form>
          </div>
        </section>

        <section id="participer" className="scroll-mt-20 bg-noir py-24 text-blanc md:py-36">
          <div className="shell grid gap-12 md:grid-cols-12">
            <div className="md:col-span-7">
              <span className="kicker text-blanc/50">04 / À plusieurs</span>
              <h2 className="edit-target mt-8 whitespace-pre-line text-xxl" onClick={() => openEdit("participation_title")}>
                {content.participation_title}
              </h2>
              <p className="edit-target mt-8 max-w-xl text-lg font-light leading-relaxed text-blanc/70" onClick={() => openEdit("participation_intro")}>
                {content.participation_intro}
              </p>
              <div className="mt-14 grid grid-cols-2 gap-5 border-t border-blanc/20 pt-6">
                {["Partager une problématique", "Tester un prototype", "Apporter une compétence", "Proposer une collaboration"].map((item, index) => (
                  <div key={item} className="text-sm">
                    <span className="mb-3 block kicker text-mint">0{index + 1}</span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <form onSubmit={(event) => void send(event)} className="space-y-4 md:col-span-4 md:col-start-9 md:pt-10">
              <p className="kicker text-blanc/50">Une idée, une question, un geste ?</p>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nom" className="w-full border-b border-blanc/30 bg-transparent py-3 text-sm outline-none placeholder:text-blanc/40 focus:border-mint" />
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="E-mail" className="w-full border-b border-blanc/30 bg-transparent py-3 text-sm outline-none placeholder:text-blanc/40 focus:border-mint" />
              <input value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })} placeholder="Compétence / rôle" className="w-full border-b border-blanc/30 bg-transparent py-3 text-sm outline-none placeholder:text-blanc/40 focus:border-mint" />
              <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="w-full border-b border-blanc/30 bg-noir py-3 text-sm text-blanc/70 outline-none">
                <option value="">Projet (facultatif)</option>
                {site.projects.map((project) => (
                  <option key={project.id} value={project.title}>
                    {project.title}
                  </option>
                ))}
              </select>
              <textarea required minLength={10} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Votre message" rows={3} className="w-full resize-y border-b border-blanc/30 bg-transparent py-3 text-sm outline-none placeholder:text-blanc/40 focus:border-mint" />
              <label className="flex items-start gap-3 pt-2 text-sm leading-relaxed text-blanc/70">
                <input type="checkbox" required checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-1 accent-mint" />
                J’accepte que mon message soit transmis à Matthieu. Il reste privé.
              </label>
              <button disabled={busy} className="flex h-12 w-full items-center justify-between border border-blanc/50 px-4 kicker transition hover:bg-mint hover:text-noir disabled:opacity-50">
                {busy ? "Envoi…" : "Envoyer ma contribution"} <ArrowUpRight size={16} />
              </button>
              {formStatus && (
                <p role="status" className="text-sm text-mint">
                  {formStatus}
                </p>
              )}
            </form>
          </div>
        </section>
      </main>
      <SiteFooter />

      {owner && (
        <button type="button" onClick={() => setEditing((v) => !v)} className="fixed bottom-5 right-5 z-40 flex h-12 items-center gap-2 bg-mint px-4 kicker text-noir">
          <Pencil size={14} />
          {editing ? "Fermer l’édition" : "Éditer la page"}
        </button>
      )}
      {key && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-noir/70 p-5">
          <div className="w-full max-w-xl bg-blanc p-6 text-noir">
            <div className="mb-4 flex items-center justify-between">
              <p className="kicker">Modifier · {key.replaceAll("_", " ")}</p>
              <button type="button" aria-label="Fermer" onClick={() => setKey("")}>
                <X size={18} />
              </button>
            </div>
            <textarea autoFocus value={value} onChange={(e) => setValue(e.target.value)} rows={8} className="w-full border border-noir/15 bg-blanc p-3 text-sm outline-none focus:border-mint" />
            {notice && <p className="mt-3 text-sm text-rose">{notice}</p>}
            <div className="mt-4 flex justify-end gap-3">
              <button type="button" onClick={() => setKey("")} className="h-11 px-4 text-sm">
                Annuler
              </button>
              <button type="button" disabled={busy} onClick={() => void saveInline()} className="h-11 bg-noir px-5 kicker text-blanc disabled:opacity-50">
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
