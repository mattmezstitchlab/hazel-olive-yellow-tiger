import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Download, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { CATEGORIES, HERO_KEYS, SIZES, STATES, STATUS_CLASS, TEXT_KEYS } from "@/lib/atelier/constants";
import {
  deleteContribution,
  deleteJournal,
  deleteProject,
  exportArchive,
  getAtelierBundle,
  importArchive,
  reorderProjects,
  saveContents,
  saveJournal,
  saveProject,
  setContributionRead,
} from "@/lib/atelier/server";
import type { AtelierBundle, JournalEntry, Project, ProjectContent } from "@/lib/atelier/types";
import { UserButton } from "@/lib/auth/gates";
import { HeroBlock } from "./hero";
import { compressImage, errorText, formatDate } from "./media";

const TABS = [
  ["hero", "Hero"],
  ["projets", "Projets"],
  ["journal", "Journal"],
  ["textes", "Textes"],
  ["visuels", "Visuels"],
  ["messages", "Messages"],
  ["sauvegarde", "Sauvegarde"],
] as const;

type Tab = (typeof TABS)[number][0];

type ProjectDraft = {
  id?: number;
  title: string;
  slug: string;
  category: string;
  year: string;
  status: string;
  image_url: string;
  description: string;
  size: string;
  featured: boolean;
  published: boolean;
  content: ProjectContent;
};

const emptyProject = (): ProjectDraft => ({
  title: "",
  slug: "",
  category: "Expérimentations",
  year: String(new Date().getFullYear()),
  status: "Hypothèse",
  image_url: "",
  description: "",
  size: "square",
  featured: false,
  published: false,
  content: {},
});

const field = "mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base tracking-normal text-noir outline-none focus:border-mint";

export function AtelierStudio() {
  const [bundle, setBundle] = useState<AtelierBundle | null>(null);
  const [tab, setTab] = useState<Tab>("hero");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [hero, setHero] = useState<Record<string, string>>({});
  const [projectDraft, setProjectDraft] = useState<ProjectDraft | null>(null);
  const [journalDraft, setJournalDraft] = useState<Partial<JournalEntry> | null>(null);
  const [textKey, setTextKey] = useState<string>(TEXT_KEYS[0]);
  const [textValue, setTextValue] = useState("");
  const [format, setFormat] = useState("square");
  const [socialId, setSocialId] = useState<number | "">("");
  const [exportData, setExportData] = useState("");

  const load = async () => {
    const next = await getAtelierBundle();
    setBundle(next);
    setHero(Object.fromEntries(HERO_KEYS.map((key) => [key, next.content[key] ?? ""])));
    setTextValue(next.content[textKey] ?? "");
    return next;
  };

  useEffect(() => {
    void load().catch((error) => setNotice(errorText(error)));
    // initial load only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = async (action: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    setNotice("");
    try {
      await action();
      setNotice(ok);
      await load();
    } catch (error) {
      setNotice(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const onImage = async (file: File, apply: (url: string) => void) => {
    setBusy(true);
    try {
      apply(await compressImage(file));
    } catch (error) {
      setNotice(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  if (!bundle) {
    return (
      <div className="grid min-h-screen place-items-center bg-papier">
        <p className="kicker text-gris">{notice || "Ouverture de l’atelier…"}</p>
      </div>
    );
  }

  const previewContent = { ...bundle.content, ...hero };
  const move = (index: number, dir: number) => {
    const ids = bundle.projects.map((project) => project.id);
    const next = index + dir;
    if (next < 0 || next >= ids.length) return;
    const copy = [...ids];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    void run(() => reorderProjects({ data: copy }), "Ordre enregistré.");
  };

  return (
    <div className="min-h-screen bg-papier text-noir">
      <header className="sticky top-0 z-30 border-b border-noir/10 bg-blanc">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <Link to="/" className="text-sm font-bold tracking-tight">
            AIME® <span className="font-normal text-gris">/ Atelier</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden kicker text-mint sm:inline">Compte autorisé</span>
            <UserButton />
          </div>
        </div>
      </header>
      <div className="shell grid md:grid-cols-[200px_1fr]">
        <aside className="border-b border-noir/10 py-6 md:min-h-[calc(100vh-4rem)] md:border-b-0 md:border-r md:py-8 md:pr-6">
          <p className="mb-4 kicker text-gris">Atelier privé</p>
          <nav className="flex gap-2 overflow-x-auto md:flex-col">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`h-11 shrink-0 px-3 text-left text-sm ${tab === id ? "bg-noir text-blanc" : "text-gris hover:bg-noir/5"}`}
              >
                {label}
              </button>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 py-8 md:py-10 md:pl-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="kicker text-gris">Seul votre compte Google</span>
              <h1 className="mt-2 text-display">
                {tab === "hero" ? "Le premier écran." : tab === "projets" ? "Les explorations." : tab === "journal" ? "Le journal." : tab === "textes" ? "Textes & manifeste." : tab === "visuels" ? "Visuels." : tab === "messages" ? "Messages privés." : "Sauvegarde."}
              </h1>
            </div>
            {tab === "projets" && (
              <button type="button" onClick={() => setProjectDraft(emptyProject())} className="flex h-12 items-center gap-2 bg-noir px-4 kicker text-blanc">
                <Plus size={14} /> Nouveau projet
              </button>
            )}
            {tab === "journal" && (
              <button type="button" onClick={() => setJournalDraft({ title: "", body: "", image_url: "", published: false, project_id: null })} className="flex h-12 items-center gap-2 bg-noir px-4 kicker text-blanc">
                <Plus size={14} /> Nouvelle note
              </button>
            )}
          </div>
          {notice && (
            <div className="mb-6 flex items-start justify-between gap-4 border-l-2 border-mint bg-blanc px-4 py-3 text-sm">
              <p>{notice}</p>
              <button type="button" aria-label="Fermer" onClick={() => setNotice("")}>
                <X size={15} />
              </button>
            </div>
          )}

          {tab === "hero" && (
            <div className="grid gap-8 xl:grid-cols-[minmax(0,28rem)_1fr]">
              <form
                className="border border-noir/10 bg-blanc p-6"
                onSubmit={(event) => {
                  event.preventDefault();
                  void run(
                    () => saveContents({ data: HERO_KEYS.map((key) => ({ key, value: hero[key] ?? "" })) }),
                    "Hero enregistré. Il est en ligne.",
                  );
                }}
              >
                <p className="text-sm leading-relaxed text-gris">
                  Titre, accroche, rôle, question et image du premier écran. L’aperçu à droite reprend la composition du site.
                </p>
                <label className="mt-6 block kicker">
                  Titre
                  <textarea value={hero.hero_title ?? ""} onChange={(e) => setHero({ ...hero, hero_title: e.target.value })} rows={3} className={field} />
                </label>
                <label className="mt-5 block kicker">
                  Accroche
                  <textarea value={hero.hero_subtitle ?? ""} onChange={(e) => setHero({ ...hero, hero_subtitle: e.target.value })} rows={2} className={field} />
                </label>
                <label className="mt-5 block kicker">
                  Rôle
                  <input value={hero.hero_role ?? ""} onChange={(e) => setHero({ ...hero, hero_role: e.target.value })} className={field} />
                </label>
                <label className="mt-5 block kicker">
                  Question
                  <textarea value={hero.hero_question ?? ""} onChange={(e) => setHero({ ...hero, hero_question: e.target.value })} rows={3} className={field} />
                </label>
                <label className="mt-5 block kicker">
                  Image du hero
                  <input
                    type="file"
                    accept="image/*"
                    className="mt-3 block text-sm normal-case tracking-normal"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void onImage(file, (url) => setHero((current) => ({ ...current, hero_image: url })));
                    }}
                  />
                </label>
                <label className="mt-4 block kicker">
                  ou URL https
                  <input value={hero.hero_image?.startsWith("data:") ? "" : (hero.hero_image ?? "")} onChange={(e) => setHero({ ...hero, hero_image: e.target.value })} placeholder="https://" className={field} />
                </label>
                {hero.hero_image && (
                  <div className="mt-4 flex items-center gap-4">
                    <img src={hero.hero_image} alt="" className="h-20 w-32 object-cover" />
                    <button type="button" className="text-sm underline" onClick={() => setHero({ ...hero, hero_image: "" })}>
                      Retirer l’image
                    </button>
                  </div>
                )}
                <button disabled={busy} className="mt-8 flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc disabled:opacity-50">
                  <Save size={14} /> Enregistrer le hero
                </button>
              </form>
              <div className="overflow-hidden border border-noir/10 bg-noir">
                <HeroBlock content={previewContent} framed />
              </div>
            </div>
          )}

          {tab === "projets" && (
            <div className="space-y-3">
              {bundle.projects.map((project, index) => (
                <article key={project.id} className="grid gap-4 border border-noir/10 bg-blanc p-4 md:grid-cols-[7rem_1fr_auto] md:items-center">
                  <div className="ratio-wide overflow-hidden bg-voile">
                    {project.image_url && <img src={project.image_url} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-medium">{project.title}</h2>
                      <span className={`h-2 w-2 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}`} />
                      <span className="kicker text-gris">{project.category}</span>
                    </div>
                    <p className="mt-1 text-sm text-gris">
                      {project.status} · {project.year} · {project.published ? "Publié" : "Brouillon"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-gris">
                    <button type="button" className="grid h-11 w-11 place-items-center" disabled={index === 0} aria-label="Remonter" onClick={() => move(index, -1)}>
                      <ArrowUpRight className="-rotate-45" size={16} />
                    </button>
                    <button type="button" className="grid h-11 w-11 place-items-center" disabled={index === bundle.projects.length - 1} aria-label="Descendre" onClick={() => move(index, 1)}>
                      <ArrowUpRight className="rotate-45" size={16} />
                    </button>
                    <button type="button" className="grid h-11 w-11 place-items-center" aria-label="Modifier" onClick={() => setProjectDraft({ ...project, content: project.content || {} })}>
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="grid h-11 w-11 place-items-center"
                      aria-label="Supprimer"
                      onClick={() => {
                        if (!confirm("Supprimer définitivement ce projet ?")) return;
                        void run(() => deleteProject({ data: project.id }), "Projet supprimé.");
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
              {bundle.projects.length === 0 && <p className="py-12 text-sm text-gris">Aucun projet. Ajoutez une première piste.</p>}
            </div>
          )}

          {tab === "journal" && (
            <div className="space-y-3">
              {bundle.journal.map((entry) => (
                <article key={entry.id} className="flex flex-wrap items-start justify-between gap-4 border border-noir/10 bg-blanc p-5">
                  <div>
                    <p className="kicker text-gris">
                      {formatDate(entry.created_at)} · {entry.published ? "Publié" : "Brouillon"}
                    </p>
                    <h2 className="mt-2 text-xl">{entry.title}</h2>
                    <p className="mt-2 max-w-2xl text-sm text-gris">{entry.body}</p>
                  </div>
                  <div className="flex">
                    <button type="button" className="grid h-11 w-11 place-items-center" aria-label="Modifier" onClick={() => setJournalDraft(entry)}>
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="grid h-11 w-11 place-items-center"
                      aria-label="Supprimer"
                      onClick={() => {
                        if (!confirm("Supprimer cette note ?")) return;
                        void run(() => deleteJournal({ data: entry.id }), "Note supprimée.");
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {tab === "textes" && (
            <div className="max-w-3xl border border-noir/10 bg-blanc p-6 md:p-9">
              <p className="text-sm text-gris">Manifeste, portrait et invitation. Le hero se modifie dans son propre onglet.</p>
              <label className="mt-6 block kicker">
                Bloc
                <select
                  value={textKey}
                  onChange={(e) => {
                    setTextKey(e.target.value);
                    setTextValue(bundle.content[e.target.value] ?? "");
                  }}
                  className={field}
                >
                  {TEXT_KEYS.map((key) => {
                    const labels: Record<string, string> = {
                      manifesto_title: "Titre du manifeste",
                      manifesto: "Texte du manifeste",
                      manifesto_quote: "Citation",
                      portrait_image: "Portrait du fondateur (sous le hero)",
                      participation_title: "Titre participation",
                      participation_intro: "Texte participation",
                    };
                    return (
                      <option key={key} value={key}>
                        {labels[key] ?? key.replaceAll("_", " ")}
                      </option>
                    );
                  })}
                </select>
              </label>
              <textarea value={textValue} onChange={(e) => setTextValue(e.target.value)} rows={14} className="mt-5 w-full border border-noir/15 bg-papier p-4 text-sm leading-relaxed outline-none focus:border-mint" />
              {textKey === "portrait_image" && (
                <div className="mt-4">
                  <label className="block kicker">
                    Importer le portrait du fondateur
                    <input
                      type="file"
                      accept="image/*"
                      className="mt-2 block text-sm normal-case tracking-normal"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void onImage(file, setTextValue);
                      }}
                    />
                  </label>
                  {textValue && (
                    <div className="mt-4 flex items-center gap-4">
                      <img src={textValue} alt="Aperçu portrait" className="h-24 w-20 object-cover" />
                      <button type="button" className="text-sm underline" onClick={() => setTextValue("")}>
                        Retirer le portrait
                      </button>
                    </div>
                  )}
                  <p className="mt-3 text-xs text-gris">Ce portrait apparaît sous le hero, dans la section Manifeste.</p>
                </div>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => void run(() => saveContents({ data: [{ key: textKey, value: textValue }] }), "Texte enregistré.")}
                className="mt-5 flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc disabled:opacity-50"
              >
                <Save size={14} /> Enregistrer
              </button>
            </div>
          )}

          {tab === "visuels" && (
            <div className="grid gap-8 md:grid-cols-2">
              <section className="border border-noir/10 bg-blanc p-6">
                <p className="kicker text-gris">Visuel de partage</p>
                <h2 className="mt-3 text-2xl tracking-tight">Une image, une idée.</h2>
                <label className="mt-6 block kicker">
                  Projet
                  <select value={socialId} onChange={(e) => setSocialId(e.target.value ? Number(e.target.value) : "")} className={field}>
                    <option value="">Recherche ouverte</option>
                    {bundle.projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="mt-5 block kicker">
                  Format
                  <select value={format} onChange={(e) => setFormat(e.target.value)} className={field}>
                    <option value="square">Carré · 1080 × 1080</option>
                    <option value="portrait">Portrait · 1080 × 1350</option>
                    <option value="story">Story · 1080 × 1920</option>
                    <option value="landscape">Paysage · 1200 × 630</option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const sizes: Record<string, [number, number]> = {
                      square: [1080, 1080],
                      portrait: [1080, 1350],
                      story: [1080, 1920],
                      landscape: [1200, 630],
                    };
                    const canvas = document.createElement("canvas");
                    [canvas.width, canvas.height] = sizes[format] ?? sizes.square;
                    const ctx = canvas.getContext("2d");
                    if (!ctx) return;
                    const chosen = bundle.projects.find((project) => project.id === socialId);
                    ctx.fillStyle = "#0A0A0A";
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.fillStyle = "#61E9C8";
                    ctx.fillRect(64, 80, 58, 4);
                    ctx.fillStyle = "#F7F7F5";
                    ctx.font = "700 72px Outfit, sans-serif";
                    const words = (chosen?.title || "RECHERCHE OUVERTE").split(" ");
                    let y = canvas.height * 0.46;
                    let line = "";
                    for (const word of words) {
                      const trial = line ? `${line} ${word}` : word;
                      if (ctx.measureText(trial).width > canvas.width - 128) {
                        ctx.fillText(line, 64, y);
                        line = word;
                        y += 86;
                      } else line = trial;
                    }
                    if (line) ctx.fillText(line, 64, y);
                    ctx.fillStyle = "#61E9C8";
                    ctx.font = "24px Outfit, sans-serif";
                    ctx.fillText(chosen?.category || "AIME® · RECHERCHE OUVERTE", 64, canvas.height - 110);
                    ctx.fillStyle = "#F7F7F5";
                    ctx.font = "18px Outfit, sans-serif";
                    ctx.fillText("Matthieu Lecointre  ·  lemondeaime.com", 64, canvas.height - 68);
                    const link = document.createElement("a");
                    link.download = `aime-visuel-${format}.png`;
                    link.href = canvas.toDataURL("image/png");
                    link.click();
                  }}
                  className="mt-7 flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc"
                >
                  <Download size={15} /> Exporter PNG
                </button>
              </section>
              <div className="grid min-h-72 place-items-end bg-noir p-8 text-blanc">
                <div className="w-full">
                  <span className="kicker text-mint">AIME®</span>
                  <p className="mt-8 text-4xl font-bold leading-none tracking-tight">{bundle.projects.find((project) => project.id === socialId)?.title || bundle.projects[0]?.title || "RECHERCHE OUVERTE"}</p>
                  <p className="mt-8 kicker text-blanc/50">Matthieu Lecointre</p>
                </div>
              </div>
            </div>
          )}

          {tab === "messages" && (
            <div className="space-y-3">
              <p className="max-w-2xl text-sm text-gris">Ces messages viennent du formulaire public. Ils ne sont jamais affichés sur le site.</p>
              {bundle.contributions.length === 0 ? (
                <p className="border border-noir/10 bg-blanc p-8 text-sm text-gris">Aucun message pour l’instant.</p>
              ) : (
                bundle.contributions.map((item) => (
                  <article key={item.id} className="border border-noir/10 bg-blanc p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="kicker text-gris">
                          {formatDate(item.created_at)} · {item.read ? "Lu" : "Nouveau"}
                        </p>
                        <h2 className="mt-2 text-lg">
                          {item.name} <span className="text-sm font-normal text-gris">/ {item.email}</span>
                        </h2>
                      </div>
                      <div className="flex gap-4 text-sm">
                        <button type="button" className="underline" onClick={() => void run(() => setContributionRead({ data: { id: item.id, read: !item.read } }), "Message mis à jour.")}>
                          {item.read ? "Marquer nouveau" : "Marquer lu"}
                        </button>
                        <button
                          type="button"
                          className="text-gris underline"
                          onClick={() => {
                            if (!confirm("Supprimer ce message ?")) return;
                            void run(() => deleteContribution({ data: item.id }), "Message supprimé.");
                          }}
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-gris">
                      {item.skill}
                      {item.project ? ` · ${item.project}` : ""}
                    </p>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{item.message}</p>
                  </article>
                ))
              )}
            </div>
          )}

          {tab === "sauvegarde" && (
            <div className="max-w-3xl border border-noir/10 bg-blanc p-7">
              <p className="text-sm leading-relaxed text-gris">
                Export du hero, des textes, des projets et du journal. Les messages privés ne sont pas inclus.
              </p>
              <button
                type="button"
                onClick={() =>
                  void run(async () => {
                    const data = await exportArchive();
                    setExportData(JSON.stringify(data, null, 2));
                  }, "Export prêt.")
                }
                className="mt-6 flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc"
              >
                <Download size={14} /> Préparer un export
              </button>
              <label className="mt-6 block text-sm text-gris">
                Importer une sauvegarde JSON
                <input
                  type="file"
                  accept="application/json,.json"
                  className="mt-2 block text-sm"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    void run(async () => {
                      const parsed = JSON.parse(await file.text()) as {
                        projects?: unknown[];
                        journal?: unknown[];
                        site_content?: unknown[];
                      };
                      const result = await importArchive({ data: parsed });
                      setNotice(`Import fusionné : projets ${result.imported.projects}, journal ${result.imported.journal}, textes ${result.imported.site_content}.`);
                    }, "Import terminé.");
                  }}
                />
              </label>
              {exportData && (
                <>
                  <textarea readOnly value={exportData} rows={12} className="mt-5 w-full border border-noir/15 bg-papier p-3 font-mono text-xs" />
                  <button
                    type="button"
                    onClick={() => {
                      const blob = new Blob([exportData], { type: "application/json" });
                      const link = document.createElement("a");
                      link.href = URL.createObjectURL(blob);
                      link.download = `aime-export-${new Date().toISOString().slice(0, 10)}.json`;
                      link.click();
                      URL.revokeObjectURL(link.href);
                    }}
                    className="mt-3 flex h-11 items-center gap-2 border border-noir/30 px-4 text-sm"
                  >
                    <Download size={14} /> Télécharger le JSON
                  </button>
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {projectDraft && (
        <form
          className="fixed inset-0 z-50 overflow-y-auto bg-noir/60 p-4 md:p-10"
          onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              await saveProject({ data: projectDraft });
              setProjectDraft(null);
            }, "Projet enregistré.");
          }}
        >
          <div className="mx-auto max-w-3xl bg-blanc p-6 md:p-10">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <span className="kicker text-gris">{projectDraft.id ? "Modifier" : "Créer"}</span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight">{projectDraft.title || "Nouveau projet"}</h2>
                {projectDraft.content.submitted_by && (
                  <p className="mt-2 text-sm text-gris">
                    Proposition reçue de {projectDraft.content.submitted_by}
                    {projectDraft.content.submitted_email ? ` (${projectDraft.content.submitted_email})` : ""}
                  </p>
                )}
              </div>
              <button type="button" aria-label="Fermer" onClick={() => setProjectDraft(null)}>
                <X />
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="kicker">
                Titre
                <input required value={projectDraft.title} onChange={(e) => setProjectDraft({ ...projectDraft, title: e.target.value })} className={field} />
              </label>
              <label className="kicker">
                Slug
                <input value={projectDraft.slug} onChange={(e) => setProjectDraft({ ...projectDraft, slug: e.target.value })} className={field} />
              </label>
              <label className="kicker">
                Catégorie
                <select value={projectDraft.category} onChange={(e) => setProjectDraft({ ...projectDraft, category: e.target.value })} className={field}>
                  {CATEGORIES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="kicker">
                État
                <select value={projectDraft.status} onChange={(e) => setProjectDraft({ ...projectDraft, status: e.target.value })} className={field}>
                  {STATES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="kicker">
                Année
                <input value={projectDraft.year} onChange={(e) => setProjectDraft({ ...projectDraft, year: e.target.value })} className={field} />
              </label>
              <label className="kicker">
                Format
                <select value={projectDraft.size} onChange={(e) => setProjectDraft({ ...projectDraft, size: e.target.value })} className={field}>
                  {SIZES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="mt-5 block kicker">
              Présentation
              <textarea value={projectDraft.description} onChange={(e) => setProjectDraft({ ...projectDraft, description: e.target.value })} rows={3} className={field} />
            </label>
            <label className="mt-5 block kicker">
              Image
              <input
                type="file"
                accept="image/*"
                className="mt-2 block text-sm normal-case tracking-normal"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void onImage(file, (url) => setProjectDraft((current) => (current ? { ...current, image_url: url } : current)));
                }}
              />
            </label>
            {projectDraft.image_url && (
              <div className="mt-4 flex items-center gap-4">
                <img src={projectDraft.image_url} alt="" className="h-20 w-28 object-cover" />
                <button type="button" className="text-sm underline" onClick={() => setProjectDraft({ ...projectDraft, image_url: "" })}>
                  Retirer
                </button>
              </div>
            )}
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {(
                [
                  ["context", "Contexte"],
                  ["process", "Hypothèse & processus"],
                  ["mechanism", "Mécanisme"],
                  ["limits", "Limites"],
                  ["next", "Prochaines étapes"],
                  ["skills", "Compétences"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="kicker">
                  {label}
                  <textarea
                    value={projectDraft.content[key] ?? ""}
                    onChange={(e) => setProjectDraft({ ...projectDraft, content: { ...projectDraft.content, [key]: e.target.value } })}
                    rows={3}
                    className={field}
                  />
                </label>
              ))}
            </div>
            <label className="mt-4 block kicker">
              Lien prototype https
              <input
                value={projectDraft.content.link ?? ""}
                onChange={(e) => setProjectDraft({ ...projectDraft, content: { ...projectDraft.content, link: e.target.value } })}
                className={field}
                placeholder="https://"
              />
            </label>
            <label className="mt-4 block kicker">
              Lien vidéo (YouTube, Vimeo, Google Drive ou .mp4/.webm)
              <input
                value={projectDraft.content.video ?? ""}
                onChange={(e) => setProjectDraft({ ...projectDraft, content: { ...projectDraft.content, video: e.target.value } })}
                className={field}
                placeholder="https://… (remplace l’image si présent, en boucle)"
              />
              <p className="mt-1 text-xs font-normal normal-case tracking-normal text-gris">
                Si renseigné, la vidéo s’affiche à la place de l’image (lecture en boucle, muette).
              </p>
            </label>
            <div className="mt-6 flex flex-wrap gap-5 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={projectDraft.featured} onChange={(e) => setProjectDraft({ ...projectDraft, featured: e.target.checked })} />
                Mettre en avant
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={projectDraft.published} onChange={(e) => setProjectDraft({ ...projectDraft, published: e.target.checked })} />
                Publier
              </label>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <button type="button" onClick={() => setProjectDraft(null)} className="h-12 px-4 text-sm">
                Annuler
              </button>
              <button disabled={busy} className="flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc disabled:opacity-50">
                <Save size={14} /> Enregistrer
              </button>
            </div>
          </div>
        </form>
      )}

      {journalDraft && (
        <form
          className="fixed inset-0 z-50 grid place-items-center bg-noir/60 p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              await saveJournal({
                data: {
                  id: journalDraft.id,
                  title: journalDraft.title,
                  body: journalDraft.body,
                  image_url: journalDraft.image_url,
                  project_id: journalDraft.project_id,
                  published: journalDraft.published,
                },
              });
              setJournalDraft(null);
            }, "Note enregistrée.");
          }}
        >
          <div className="w-full max-w-xl bg-blanc p-7">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl">Note de journal</h2>
              <button type="button" aria-label="Fermer" onClick={() => setJournalDraft(null)}>
                <X />
              </button>
            </div>
            <input required value={journalDraft.title ?? ""} onChange={(e) => setJournalDraft({ ...journalDraft, title: e.target.value })} placeholder="Titre" className="mb-4 w-full border-b border-noir/20 bg-transparent py-3 text-lg outline-none" />
            <textarea required value={journalDraft.body ?? ""} onChange={(e) => setJournalDraft({ ...journalDraft, body: e.target.value })} placeholder="Note" rows={6} className="w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none" />
            <input value={journalDraft.image_url ?? ""} onChange={(e) => setJournalDraft({ ...journalDraft, image_url: e.target.value })} placeholder="URL image https, facultatif" className="mt-4 w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none" />
            <select
              value={journalDraft.project_id ?? ""}
              onChange={(e) => setJournalDraft({ ...journalDraft, project_id: e.target.value ? Number(e.target.value) : null })}
              className="mt-4 w-full border-b border-noir/20 bg-transparent py-3 text-sm"
            >
              <option value="">Relier à un projet (facultatif)</option>
              {bundle.projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
            <label className="mt-5 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={Boolean(journalDraft.published)} onChange={(e) => setJournalDraft({ ...journalDraft, published: e.target.checked })} />
              Publier cette note
            </label>
            <button disabled={busy} className="mt-6 h-12 bg-noir px-5 kicker text-blanc disabled:opacity-50">
              Enregistrer
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
