import { useMemo, useState, type FormEvent } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, ChevronDown, Pencil, X } from "lucide-react";
import {
  CATEGORIES,
  CONTENT_KEYS,
  TECH_STATE_CLASS,
  isOwnerEmail,
} from "@/lib/atelier/constants";
import {
  saveContents,
  sendContribution,
  submitPublicProject,
} from "@/lib/atelier/server";
import type { PublicSite } from "@/lib/atelier/types";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Reveal } from "./reveal";
import { SiteFooter, SiteHeader } from "./chrome";
import { HeroBlock } from "./hero";
import { AiMeSection } from "./sections/ai-me";
import { DossiersDemo } from "./sections/dossiers";
import { compressImage, errorText } from "./media";

function content(site: PublicSite, key: string): string {
  return site.content[key] ?? "";
}

export function Landing({ site }: { site: PublicSite }) {
  const router = useRouter();
  const { user, isPending } = useCurrentUserState();
  const owner = !isPending && isOwnerEmail(user?.primaryEmail);
  const [editing, setEditing] = useState(false);
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("Tout");
  const [showFull, setShowFull] = useState(false);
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

  const enabled = useMemo(
    () => site.sections.filter((section) => section.enabled),
    [site.sections],
  );
  const isOn = (keyName: string) => enabled.some((section) => section.key === keyName);
  const manifesto = content(site, "manifesto");
  const excerpt = manifesto.split("\n\n").slice(0, 3).join("\n\n");
  const visibleProjects = useMemo(
    () => site.projects.filter((project) => filter === "Tout" || project.category === filter),
    [site.projects, filter],
  );

  const openEdit = (next: string) => {
    if (!owner || !editing) return;
    if (!CONTENT_KEYS.includes(next as (typeof CONTENT_KEYS)[number])) return;
    setKey(next);
    setValue(site.content[next] ?? "");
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
      setProposal({ name: "", email: "", title: "", category: "Expérimentations", year: String(new Date().getFullYear()), description: "", image_url: "", video: "" });
    } catch (error) {
      setProposalStatus(errorText(error));
    } finally {
      setProposalBusy(false);
    }
  };

  const send = async (event: FormEvent) => {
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

  const onImage = async (file: File, apply: (url: string) => void) => {
    try {
      apply(await compressImage(file));
    } catch (error) {
      setNotice(errorText(error));
    }
  };

  return (
    <div className={editing ? "editing" : ""}>
      <SiteHeader tone="light" />
      <main id="top">
        <HeroBlock content={site.content} editing={editing} onEdit={owner && editing ? openEdit : undefined} />

        {/* — SECTION AIME OS — */}
        {isOn("aime-os") && (
          <section id="aime-os" className="scroll-mt-20 py-24 md:py-40">
            <div className="shell">
              <Reveal className="grid gap-12 md:grid-cols-12">
                <div className="md:col-span-6">
                  <span className="eyebrow text-architecture">AIME OS</span>
                  <h2 className="edit-target mt-6 text-display max-w-xl" onClick={() => openEdit("aime_os_title")}>
                    {content(site, "aime_os_title")}
                  </h2>
                  <p className="edit-target mt-6 max-w-md text-lg leading-relaxed text-encre" onClick={() => openEdit("aime_os_description")}>
                    {content(site, "aime_os_description")}
                  </p>
                  <div className="mt-10 flex flex-wrap gap-3">
                    <Link to="/aime-os" className="press inline-flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
                      {content(site, "aime_os_discover") || "Découvrir"}
                    </Link>
                    <a href="/aime-os?focus=bureau" className="press inline-flex h-12 items-center gap-2 border border-noir/25 px-5 kicker">
                      {content(site, "aime_os_compose") || "Composer mon bureau"}
                    </a>
                  </div>
                </div>
                <div className="md:col-span-6">
                  <div className="relative overflow-hidden rounded-3xl bg-noir ratio-3-2">
                    {content(site, "aime_os_visual") ? (
                      <img src={content(site, "aime_os_visual")} alt="Le bureau AIME OS" className="edit-target h-full w-full object-cover opacity-80" onClick={() => openEdit("aime_os_visual")} />
                    ) : (
                      <div className="edit-target grid h-full place-items-center p-8" onClick={() => openEdit("aime_os_visual")}>
                        <div className="text-center text-blanc/60">
                          <p className="kicker text-mint">Visuel AIME OS</p>
                          <p className="mt-3 text-sm">Image ou vidéo à ajouter dans l’atelier</p>
                        </div>
                      </div>
                    )}
                    <div className="absolute bottom-5 left-5 text-blanc">
                      <p className="kicker text-mint">Environnement numérique</p>
                      <p className="mt-1 text-xl font-medium tracking-tight">Un bureau qui s’adapte.</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {/* — SECTION DOSSIERS INTELLIGENTS — */}
        {isOn("dossiers") && (
          <section id="dossiers" className="scroll-mt-20 bg-nacre py-24 md:py-40">
            <div className="shell-narrow">
              <Reveal className="grid gap-10 md:grid-cols-12">
                <div className="md:col-span-5">
                  <span className="eyebrow text-intelligente">Dossiers intelligents</span>
                  <h2 className="edit-target mt-6 text-display" onClick={() => openEdit("dossiers_title")}>
                    {content(site, "dossiers_title")}
                  </h2>
                  <p className="edit-target mt-6 max-w-sm text-lg leading-relaxed text-encre" onClick={() => openEdit("dossiers_description")}>
                    {content(site, "dossiers_description")}
                  </p>
                </div>
                <div className="md:col-span-7">
                  <DossiersDemo />
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {/* — SECTION AI + ME — */}
        {isOn("ai-me") && (
          <section id="ai-me" className="scroll-mt-20 py-24 md:py-40">
            <div className="shell">
              <Reveal className="text-center">
                <span className="eyebrow text-memoire">AI + ME</span>
              </Reveal>
              <div className="mt-14">
                <AiMeSection
                  title={content(site, "ai_me_title")}
                  description={content(site, "ai_me_description")}
                />
              </div>
            </div>
          </section>
        )}

        {/* — SECTION TECHNOLOGIES — */}
        {isOn("technologies") && (
          <section id="technologies" className="scroll-mt-20 bg-noir py-24 text-blanc md:py-40">
            <div className="shell">
              <Reveal className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <span className="eyebrow text-mint">Technologies</span>
                  <h2 className="edit-target mt-6 text-display" onClick={() => openEdit("technologies_title")}>
                    {content(site, "technologies_title")}
                  </h2>
                  <p className="edit-target mt-6 max-w-lg text-lg leading-relaxed text-blanc/70" onClick={() => openEdit("technologies_description")}>
                    {content(site, "technologies_description")}
                  </p>
                </div>
                <Link to="/technologies" className="press inline-flex h-12 items-center gap-2 border border-blanc/30 px-5 kicker">
                  Toutes les technologies <ArrowUpRight size={15} />
                </Link>
              </Reveal>
              <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-blanc/10 sm:grid-cols-2 lg:grid-cols-3">
                {site.technologies.slice(0, 6).map((tech) => (
                  <Link
                    key={tech.id}
                    to="/technologies"
                    className="group/tech flex flex-col gap-4 bg-blanc/3 p-7 transition hover:bg-blanc/6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: tech.color }} />
                      <span className={`h-2 w-2 rounded-full ${TECH_STATE_CLASS[tech.development_state] ?? "bg-gris"}`} />
                    </div>
                    <div>
                      <p className="text-lg font-semibold tracking-tight">{tech.name}</p>
                      <p className="mt-1 text-sm font-light text-blanc/60">{tech.tagline}</p>
                    </div>
                    <p className="text-sm text-blanc/50">{tech.category}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* — SECTION ARTOTHÈQUE — */}
        {isOn("artothèque") && (
          <section id="artothèque" className="scroll-mt-20 py-24 md:py-40">
            <div className="shell">
              <Reveal className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <span className="eyebrow text-ensemble">Artothèque</span>
                  <h2 className="edit-target mt-6 text-display" onClick={() => openEdit("artothèque_title")}>
                    {content(site, "artothèque_title")}
                  </h2>
                  <p className="edit-target mt-6 max-w-lg text-lg leading-relaxed text-encre" onClick={() => openEdit("artothèque_description")}>
                    {content(site, "artothèque_description")}
                  </p>
                </div>
                <Link to="/artothèque" className="press inline-flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
                  Ouvrir l’artothèque <ArrowUpRight size={15} />
                </Link>
              </Reveal>
              <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
                {site.projects.slice(0, 8).map((project) => (
                  <Link
                    key={project.id}
                    to="/projet/$slug"
                    params={{ slug: project.slug }}
                    className="group block overflow-hidden rounded-2xl bg-voile ratio-square"
                  >
                    {project.image_url ? (
                      <img src={project.image_url} alt={project.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" loading="lazy" />
                    ) : (
                      <div className="grid h-full place-items-center p-5 text-center text-sm font-light text-noir/30">{project.title}</div>
                    )}
                    <p className="p-4 pt-3 text-sm font-medium tracking-tight">{project.title}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* — SECTION MANIFESTE — */}
        {isOn("manifesto") && (
          <section id="manifeste" className="scroll-mt-20 bg-papier py-24 md:py-40">
            <div className="shell">
              <div className="grid gap-14 md:grid-cols-12">
                <div className="md:col-span-3">
                  <span className="eyebrow text-gris">Manifeste</span>
                  <div className="mt-8">
                    {content(site, "portrait_image") ? (
                      <img src={content(site, "portrait_image")} alt="Portrait de Matthieu Lecointre" className="ratio-portrait w-full object-cover grayscale" />
                    ) : (
                      <div className="flex ratio-portrait w-full items-end bg-voile p-5">
                        <span className="kicker text-gris">Portrait à ajouter dans l’atelier</span>
                      </div>
                    )}
                  </div>
                  <p className="mt-3 kicker text-gris">Matthieu Lecointre — recherche en cours</p>
                </div>
                <div className="md:col-span-8 md:col-start-5">
                  <h2 className="edit-target text-display max-w-4xl whitespace-pre-line" onClick={() => openEdit("manifesto_title")}>
                    {content(site, "manifesto_title")}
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
                      {content(site, "manifesto_quote")}
                    </p>
                    <cite className="mt-6 block kicker text-gris not-italic">Notes de recherche, AIME</cite>
                  </blockquote>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* — SECTION PARTICIPATION — */}
        {isOn("participation") && (
          <section id="participer" className="scroll-mt-20 py-24 md:py-40">
            <div className="shell">
              <Reveal className="grid gap-12 md:grid-cols-12">
                <div className="md:col-span-6">
                  <span className="eyebrow text-architecture">Participer</span>
                  <h2 className="edit-target mt-6 text-display whitespace-pre-line" onClick={() => openEdit("participation_title")}>
                    {content(site, "participation_title")}
                  </h2>
                  <p className="edit-target mt-6 max-w-md text-lg leading-relaxed text-encre" onClick={() => openEdit("participation_intro")}>
                    {content(site, "participation_intro")}
                  </p>
                  <div className="mt-12 grid grid-cols-2 gap-5 border-t border-noir/15 pt-6">
                    {["Partager une problématique", "Tester un prototype", "Apporter une compétence", "Proposer une collaboration"].map((item, index) => (
                      <div key={item} className="text-sm">
                        <span className="mb-3 block kicker text-architecture">0{index + 1}</span>
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-6">
                  <form onSubmit={(e) => void send(e)} className="space-y-4 border-t border-noir/15 pt-8">
                    <p className="kicker text-gris">Une idée, une question, un geste ?</p>
                    <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nom" className="w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none placeholder:text-gris/60 focus:border-architecture" />
                    <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="E-mail" className="w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none placeholder:text-gris/60 focus:border-architecture" />
                    <input value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })} placeholder="Compétence / rôle" className="w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none placeholder:text-gris/60 focus:border-architecture" />
                    <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none">
                      <option value="">Projet (facultatif)</option>
                      {site.projects.map((project) => (
                        <option key={project.id} value={project.title}>{project.title}</option>
                      ))}
                    </select>
                    <textarea required minLength={10} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Votre message" rows={3} className="w-full resize-y border-b border-noir/20 bg-transparent py-3 text-sm outline-none placeholder:text-gris/60 focus:border-architecture" />
                    <label className="flex items-start gap-3 pt-2 text-sm leading-relaxed text-encre">
                      <input type="checkbox" required checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-1 accent-architecture" />
                      J’accepte que mon message soit transmis à Matthieu. Il reste privé.
                    </label>
                    <button disabled={busy} className="press flex h-12 w-full items-center justify-between border border-noir/40 px-4 kicker transition hover:bg-noir hover:text-ivoire disabled:opacity-50">
                      {busy ? "Envoi…" : "Envoyer ma contribution"} <ArrowUpRight size={16} />
                    </button>
                    {formStatus && <p role="status" className="text-sm text-architecture">{formStatus}</p>}
                  </form>
                </div>
              </Reveal>

              <Reveal className="mt-24 grid gap-8 md:grid-cols-12">
                <div className="md:col-span-5">
                  <span className="eyebrow text-gris">Proposer une recherche</span>
                  <h3 className="mt-5 text-xxl">Un projet me concernant.</h3>
                  <p className="mt-4 max-w-sm text-base leading-relaxed text-gris">
                    Agents, collaborateurs, ou toute personne : proposez un projet lié à mon travail. Il arrivera dans l’atelier pour validation.
                  </p>
                </div>
                <form onSubmit={(e) => void sendProposal(e)} className="mt-10 max-w-2xl space-y-5 border-t border-noir/15 pt-8 md:col-span-7">
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="kicker">
                      Votre nom
                      <input required value={proposal.name} onChange={(e) => setProposal({ ...proposal, name: e.target.value })} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-architecture" />
                    </label>
                    <label className="kicker">
                      E-mail
                      <input required type="email" value={proposal.email} onChange={(e) => setProposal({ ...proposal, email: e.target.value })} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-architecture" />
                    </label>
                  </div>
                  <label className="kicker">
                    Titre du projet
                    <input required value={proposal.title} onChange={(e) => setProposal({ ...proposal, title: e.target.value })} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-architecture" />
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
                      <input value={proposal.year} onChange={(e) => setProposal({ ...proposal, year: e.target.value })} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-architecture" />
                    </label>
                  </div>
                  <label className="kicker">
                    Présentation
                    <textarea value={proposal.description} onChange={(e) => setProposal({ ...proposal, description: e.target.value })} rows={4} className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-architecture" />
                  </label>
                  <label className="kicker">
                    Image (URL https)
                    <input value={proposal.image_url} onChange={(e) => setProposal({ ...proposal, image_url: e.target.value })} placeholder="https://" className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-architecture" />
                  </label>
                  <label className="kicker">
                    Vidéo (YouTube, Vimeo, Drive ou .mp4)
                    <input value={proposal.video} onChange={(e) => setProposal({ ...proposal, video: e.target.value })} placeholder="https://" className="mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base outline-none focus:border-architecture" />
                  </label>
                  <button disabled={proposalBusy} className="press flex h-12 items-center gap-2 bg-noir px-6 kicker text-ivoire disabled:opacity-50">
                    Envoyer la proposition
                  </button>
                  {proposalStatus && <p className="text-sm text-gris">{proposalStatus}</p>}
                </form>
              </Reveal>
            </div>
          </section>
        )}

        {/* Mouvements rapides */}
        <section className="border-t border-noir/10 py-12">
          <div className="shell flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <span className="kicker text-gris">Le mot de la fin</span>
              <span className="text-base font-light text-encre">Et si le véritable progrès consistait à nous rendre du temps ?</span>
            </div>
            <a href="#top" className="press inline-flex h-11 items-center gap-2 border border-noir/20 px-4 kicker">
              <ArrowDown size={15} /> Remonter
            </a>
          </div>
        </section>
      </main>
      <SiteFooter projects={site.projects} />

      {owner && (
        <button type="button" onClick={() => setEditing((v) => !v)} className="press fixed bottom-5 right-5 z-40 flex h-12 items-center gap-2 bg-architecture px-4 kicker text-noir">
          <Pencil size={14} />
          {editing ? "Fermer l’édition" : "Éditer la page"}
        </button>
      )}

      {key && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-noir/70 p-5">
          <div className="w-full max-w-xl bg-ivoire p-6 text-noir">
            <div className="mb-4 flex items-center justify-between">
              <p className="kicker">Modifier · {key.replaceAll("_", " ")}</p>
              <button type="button" aria-label="Fermer" onClick={() => setKey("")}><X size={18} /></button>
            </div>
            {IMAGE_HINT.has(key) ? (
              <label className="block">
                <span className="kicker">Importer un fichier</span>
                <input type="file" accept="image/*" className="mt-2 block text-sm normal-case tracking-normal" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onImage(f, setValue); }} />
              </label>
            ) : (
              <textarea autoFocus value={value} onChange={(e) => setValue(e.target.value)} rows={8} className="w-full border border-noir/15 bg-ivoire p-3 text-sm outline-none focus:border-architecture" />
            )}
            {IMAGE_HINT.has(key) && value && (
              <div className="mt-4 flex items-center gap-4">
                <img src={value} alt="" className="h-20 w-32 object-cover" />
                <button type="button" className="text-sm underline" onClick={() => setValue("")}>Retirer</button>
              </div>
            )}
            {notice && <p className="mt-3 text-sm text-rose">{notice}</p>}
            <div className="mt-4 flex justify-end gap-3">
              <button type="button" onClick={() => setKey("")} className="h-11 px-4 text-sm">Annuler</button>
              <button type="button" disabled={busy} onClick={() => void saveInline()} className="press h-11 bg-noir px-5 kicker text-ivoire disabled:opacity-50">Enregistrer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const IMAGE_HINT = new Set([
  "hero_image",
  "portrait_image",
  "aime_os_visual",
  "dossiers_visual",
  "ai_me_visual",
  "artothèque_visual",
]);
