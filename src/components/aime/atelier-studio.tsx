import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Download,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  ARTO_ENTRIES,
  ARTO_MODALITÉS,
  CATEGORIES,
  HERO_KEYS,
  MÉTIERS,
  SIZES,
  STATES,
  STATUS_CLASS,
  TECH_CATEGORIES,
  TECH_STATES,
  TEXT_KEYS,
} from "@/lib/atelier/constants";
import {
  deleteContribution,
  deleteJournal,
  deleteNavLink,
  deletePage,
  deleteProject,
  deleteTechnology,
  exportArchive,
  getAtelierBundle,
  importArchive,
  reorderNavLinks,
  reorderPages,
  reorderProjects,
  reorderSections,
  reorderTechnologies,
  saveContents,
  saveJournal,
  saveNavLink,
  savePage,
  saveProject,
  saveTechnology,
  setContributionRead,
  setSectionEnabled,
} from "@/lib/atelier/server";
import type {
  AtelierBundle,
  JournalEntry,
  NavLink,
  Page,
  PageBlock,
  Project,
  ProjectContent,
  Section,
  Technology,
} from "@/lib/atelier/types";
import { UserButton } from "@/lib/auth/gates";
import { HeroBlock } from "./hero";
import { compressImage, errorText, formatDate } from "./media";

const TABS = [
  ["accueil", "Accueil"],
  ["navigation", "Navigation"],
  ["pages", "Pages"],
  ["creations", "Créations"],
  ["technologies", "Technologies"],
  ["metiers", "Métiers"],
  ["artothèque", "Artothèque"],
  ["journal", "Journal"],
  ["medias", "Médias"],
  ["manifesto", "Manifeste"],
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

const field = "mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base tracking-normal text-noir outline-none focus:border-architecture";
const fieldSm = "mt-2 w-full border-b border-noir/20 bg-transparent py-2.5 text-sm tracking-normal text-noir outline-none focus:border-architecture";

export function AtelierStudio() {
  const [bundle, setBundle] = useState<AtelierBundle | null>(null);
  const [tab, setTab] = useState<Tab>("accueil");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [hero, setHero] = useState<Record<string, string>>({});
  const [projectDraft, setProjectDraft] = useState<ProjectDraft | null>(null);
  const [journalDraft, setJournalDraft] = useState<Partial<JournalEntry> | null>(null);
  const [textKey, setTextKey] = useState<string>(TEXT_KEYS[0]);
  const [textValue, setTextValue] = useState("");
  const [exportData, setExportData] = useState("");
  const [navDraft, setNavDraft] = useState<NavLink | null>(null);
  const [techDraft, setTechDraft] = useState<Technology | null>(null);
  const [pageDraft, setPageDraft] = useState<Page | null>(null);
  const [metiersJson, setMetiersJson] = useState("");

  const load = async () => {
    const next = await getAtelierBundle();
    setBundle(next);
    setHero(Object.fromEntries(HERO_KEYS.map((key) => [key, next.content[key] ?? ""])));
    setTextValue(next.content[textKey] ?? "");
    setMetiersJson(next.content.metiers_config ?? JSON.stringify(MÉTIERS, null, 2));
    return next;
  };

  useEffect(() => {
    void load().catch((error) => setNotice(errorText(error)));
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
      <div className="grid min-h-screen place-items-center bg-nacre">
        <p className="kicker text-gris">{notice || "Ouverture de l’atelier…"}</p>
      </div>
    );
  }

  const previewContent = { ...bundle.content, ...hero };

  const move = (index: number, dir: number, items: { id: number }[]) => {
    const ids = items.map((item) => item.id);
    const next = index + dir;
    if (next < 0 || next >= ids.length) return;
    const copy = [...ids];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    if (tab === "creations") return void run(() => reorderProjects({ data: copy }), "Ordre enregistré.");
    if (tab === "technologies") return void run(() => reorderTechnologies({ data: copy }), "Ordre enregistré.");
    if (tab === "navigation") return void run(() => reorderNavLinks({ data: copy }), "Ordre enregistré.");
    if (tab === "pages") return void run(() => reorderPages({ data: copy }), "Ordre enregistré.");
  };

  const moveSection = (index: number, dir: number) => {
    const keys = bundle.sections.map((s) => s.key);
    const next = index + dir;
    if (next < 0 || next >= keys.length) return;
    const copy = [...keys];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    void run(() => reorderSections({ data: copy }), "Ordre des sections enregistré.");
  };

  return (
    <div className="min-h-screen bg-nacre text-noir">
      <header className="sticky top-0 z-30 border-b border-noir/10 bg-ivoire/95 backdrop-blur-xl">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <Link to="/" className="text-sm font-bold tracking-tight">
            AIME® <span className="font-normal text-gris">/ Atelier</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden kicker text-architecture sm:inline">Administration</span>
            <UserButton />
          </div>
        </div>
      </header>

      <div className="shell grid md:grid-cols-[210px_1fr]">
        <aside className="border-b border-noir/10 py-6 md:min-h-[calc(100vh-4rem)] md:border-b-0 md:border-r md:py-8 md:pr-6">
          <p className="mb-4 kicker text-gris">Atelier privé</p>
          <nav className="flex gap-2 overflow-x-auto thin-scroll md:flex-col">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`h-11 shrink-0 px-3 text-left text-sm ${tab === id ? "bg-noir text-ivoire" : "text-gris hover:bg-noir/5"}`}
              >
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 py-8 md:py-10 md:pl-10">
          <div className="mb-8 flex items-center justify-between gap-4">
            <h1 className="text-display">
              {titleFor(tab)}
            </h1>
            <TabActions tab={tab} setTab={setTab} onCreate={(t) => {
              if (t === "creations") setProjectDraft(emptyProject());
              if (t === "technologies") setTechDraft(emptyTech());
              if (t === "navigation") setNavDraft(emptyNav());
              if (t === "pages") setPageDraft(emptyPage());
            }} />
          </div>

          {notice && (
            <div className="mb-6 flex items-start justify-between gap-4 border-l-2 border-architecture bg-ivoire px-4 py-3 text-sm">
              <p>{notice}</p>
              <button type="button" aria-label="Fermer" onClick={() => setNotice("")}><X size={15} /></button>
            </div>
          )}

          {tab === "accueil" && (
            <AccueilTab bundle={bundle} previewContent={previewContent} hero={hero} setHero={setHero} busy={busy} run={run} moveSection={moveSection} />
          )}
          {tab === "navigation" && (
            <NavigationTab nav={bundle.nav} busy={busy} run={run} move={move} navDraft={navDraft} setNavDraft={setNavDraft} />
          )}
          {tab === "pages" && (
            <PagesTab pages={bundle.pages} busy={busy} run={run} move={move} pageDraft={pageDraft} setPageDraft={setPageDraft} />
          )}
          {tab === "creations" && (
            <CreationsTab projects={bundle.projects} busy={busy} run={run} move={move} projectDraft={projectDraft} setProjectDraft={setProjectDraft} onImage={onImage} />
          )}
          {tab === "technologies" && (
            <TechnologiesTab technologies={bundle.technologies} busy={busy} run={run} move={move} techDraft={techDraft} setTechDraft={setTechDraft} />
          )}
          {tab === "metiers" && (
            <MetiersTab json={metiersJson} setJson={setMetiersJson} busy={busy} run={run} />
          )}
          {tab === "artothèque" && (
            <ArtothèqueTab projects={bundle.projects} busy={busy} run={run} />
          )}
          {tab === "journal" && (
            <JournalTab journal={bundle.journal} busy={busy} run={run} setDraft={setJournalDraft} />
          )}
          {tab === "medias" && <MediasTab bundle={bundle} />}
          {tab === "manifesto" && (
            <ManifesteTab textKey={textKey} textValue={textValue} setTextKey={setTextKey} setTextValue={setTextValue} bundle={bundle} busy={busy} run={run} onImage={onImage} />
          )}
          {tab === "messages" && (
            <MessagesTab contributions={bundle.contributions} busy={busy} run={run} />
          )}
          {tab === "sauvegarde" && (
            <SauvegardeTab busy={busy} run={run} exportData={exportData} setExportData={setExportData} setNotice={setNotice} />
          )}
        </main>
      </div>

      {projectDraft && (
        <ProjectEditor
          draft={projectDraft}
          setDraft={setProjectDraft}
          busy={busy}
          run={run}
          onImage={onImage}
        />
      )}
      {journalDraft && (
        <JournalEditor draft={journalDraft} setDraft={setJournalDraft} busy={busy} run={run} projects={bundle.projects} />
      )}
      {navDraft && (
        <NavEditor draft={navDraft} setDraft={setNavDraft} busy={busy} run={run} />
      )}
      {techDraft && (
        <TechEditor draft={techDraft} setDraft={setTechDraft} busy={busy} run={run} />
      )}
      {pageDraft && (
        <PageEditor draft={pageDraft} setDraft={setPageDraft} busy={busy} run={run} onImage={onImage} />
      )}
    </div>
  );
}

function titleFor(tab: Tab): string {
  const map: Record<Tab, string> = {
    accueil: "L’accueil.",
    navigation: "La navigation.",
    pages: "Les pages.",
    creations: "Les créations.",
    technologies: "Les technologies.",
    metiers: "Les métiers.",
    artothèque: "L’artothèque.",
    journal: "Le journal.",
    medias: "Les médias.",
    manifesto: "Manifeste & textes.",
    messages: "Messages privés.",
    sauvegarde: "Sauvegarde.",
  };
  return map[tab];
}

function TabActions({ tab, setTab, onCreate }: { tab: Tab; setTab: (t: Tab) => void; onCreate: (t: Tab) => void }) {
  const labels: Partial<Record<Tab, string>> = {
    creations: "Nouveau projet",
    technologies: "Nouvelle technologie",
    navigation: "Nouveau lien",
    pages: "Nouvelle page",
  };
  const label = labels[tab];
  if (!label) return null;
  return (
    <button type="button" onClick={() => onCreate(tab)} className="press flex h-12 items-center gap-2 bg-noir px-4 kicker text-ivoire">
      <Plus size={14} /> {label}
    </button>
  );
}

function emptyTech(): Technology {
  return {
    id: 0,
    slug: "",
    name: "",
    tagline: "",
    category: "Moteur",
    color: "#61E9C8",
    principle: "",
    utility: "",
    mechanism: "",
    applications: [],
    limits: "",
    demo: "",
    development_state: "Recherche",
    sort_order: 0,
    published: true,
  };
}

function emptyNav(): NavLink {
  return { id: 0, label: "", href: "/", group_name: "Principal", mega_key: null, kind: "link", external: false, enabled: true, sort_order: 0 };
}

function emptyPage(): Page {
  return { id: 0, slug: "", title: "", subtitle: "", layout: "standard", blocks: [], published: false, sort_order: 0 };
}

// ── Accueil ─────────────────────────────────────────────────────────────────
function AccueilTab({
  bundle, previewContent, hero, setHero, busy, run, moveSection,
}: {
  bundle: AtelierBundle;
  previewContent: Record<string, string>;
  hero: Record<string, string>;
  setHero: (h: Record<string, string>) => void;
  busy: boolean;
  run: (a: () => Promise<unknown>, ok: string) => void;
  moveSection: (i: number, d: number) => void;
}) {
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,30rem)_1fr]">
      <form
        className="border border-noir/10 bg-ivoire p-6"
        onSubmit={(e) => {
          e.preventDefault();
          void run(() => saveContents({ data: HERO_KEYS.map((key) => ({ key, value: hero[key] ?? "" })) }), "Hero enregistré. Il est en ligne.");
        }}
      >
        <p className="text-sm leading-relaxed text-gris">Le premier écran. L’aperçu à droite reprend la composition du site.</p>
        {HERO_KEYS.filter((k) => k !== "hero_image").map((key) => (
          <label key={key} className="mt-6 block kicker">
            {labelFor(key)}
            <textarea
              value={hero[key] ?? ""}
              onChange={(e) => setHero({ ...hero, [key]: e.target.value })}
              rows={key === "hero_title" || key === "hero_question" ? 3 : 2}
              className={field}
            />
          </label>
        ))}
        <label className="mt-6 block kicker">
          Image du hero
          <input
            type="file"
            accept="image/*"
            className="mt-3 block text-sm normal-case tracking-normal"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void onImageInline(f, (url) => setHero({ ...hero, hero_image: url })); }}
          />
        </label>
        {hero.hero_image && (
          <div className="mt-4 flex items-center gap-4">
            <img src={hero.hero_image} alt="" className="h-20 w-32 object-cover" />
            <button type="button" className="text-sm underline" onClick={() => setHero({ ...hero, hero_image: "" })}>Retirer</button>
          </div>
        )}
        <button disabled={busy} className="press mt-8 flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire disabled:opacity-50">
          <Save size={14} /> Enregistrer le hero
        </button>
      </form>
      <div className="overflow-hidden border border-noir/10 bg-noir">
        <HeroBlock content={previewContent} framed />
      </div>

      <div className="xl:col-span-2">
        <p className="text-sm leading-relaxed text-gris">Sections de la page d’accueil. Activez, désactivez et réorganisez sans code.</p>
        <div className="mt-6 space-y-2">
          {bundle.sections.map((section, index) => (
            <div key={section.key} className="flex items-center justify-between gap-4 border border-noir/10 bg-ivoire p-4">
              <div className="flex items-center gap-3">
                <span className="kicker text-gris">{String(index + 1).padStart(2, "0")}</span>
                <span className="font-medium">{section.title || section.key}</span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" disabled={index === 0} onClick={() => moveSection(index, -1)} className="grid h-9 w-9 place-items-center text-gris disabled:opacity-30">
                  <ArrowUpRight className="-rotate-45" size={15} />
                </button>
                <button type="button" disabled={index === bundle.sections.length - 1} onClick={() => moveSection(index, 1)} className="grid h-9 w-9 place-items-center text-gris disabled:opacity-30">
                  <ArrowUpRight className="rotate-45" size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => void run(() => setSectionEnabled({ data: { key: section.key, enabled: !section.enabled } }), section.enabled ? "Section désactivée." : "Section activée.")}
                  className={`h-9 rounded-full px-3 kicker ${section.enabled ? "bg-architecture text-noir" : "bg-noir/10 text-gris"}`}
                >
                  {section.enabled ? "Activée" : "Désactivée"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

async function onImageInline(file: File, apply: (url: string) => void) {
  // reuse compressImage without the busy flag of the parent
  try {
    apply(await compressImage(file));
  } catch {
    /* handled by caller state */
  }
}

function labelFor(key: string): string {
  const map: Record<string, string> = {
    hero_title: "Titre",
    hero_subtitle: "Accroche",
    hero_role: "Rôle",
    hero_question: "Question",
    hero_image: "Image du hero",
    portrait_image: "Portrait du fondateur",
    manifesto_title: "Titre du manifeste",
    manifesto: "Texte du manifeste",
    manifesto_quote: "Citation",
    participation_title: "Titre participation",
    participation_intro: "Texte participation",
  };
  return map[key] ?? key.replaceAll("_", " ");
}

// ── Navigation ──────────────────────────────────────────────────────────────
function NavigationTab({
  nav, busy, run, move, navDraft, setNavDraft,
}: {
  nav: NavLink[];
  busy: boolean;
  run: (a: () => Promise<unknown>, ok: string) => void;
  move: (i: number, d: number, items: { id: number }[]) => void;
  navDraft: NavLink | null;
  setNavDraft: (n: NavLink | null) => void;
}) {
  return (
    <div className="space-y-3">
      {nav.map((item, index) => (
        <div key={item.id} className="grid items-center gap-3 border border-noir/10 bg-ivoire p-4 md:grid-cols-[1fr_auto]">
          <div className="flex items-center gap-3">
            <span className={`h-2 w-2 rounded-full ${item.enabled ? "bg-architecture" : "bg-gris"}`} />
            <span className="font-medium">{item.label}</span>
            <span className="kicker text-gris">{item.href}</span>
            {item.mega_key && <span className="kicker text-intelligente">menu</span>}
            {item.external && <span className="kicker text-rose">externe</span>}
          </div>
          <div className="flex items-center gap-1 text-gris">
            <button type="button" className="grid h-9 w-9 place-items-center disabled:opacity-30" disabled={index === 0} onClick={() => move(index, -1, nav)}><ArrowUpRight className="-rotate-45" size={14} /></button>
            <button type="button" className="grid h-9 w-9 place-items-center disabled:opacity-30" disabled={index === nav.length - 1} onClick={() => move(index, 1, nav)}><ArrowUpRight className="rotate-45" size={14} /></button>
            <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => setNavDraft(item)}><Pencil size={14} /></button>
            <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => { if (confirm("Supprimer ce lien ?")) void run(() => deleteNavLink({ data: item.id }), "Lien supprimé."); }}><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
      {nav.length === 0 && <p className="py-12 text-sm text-gris">Aucun lien. Ajoutez une première entrée.</p>}
      {navDraft && (
        <NavEditor draft={navDraft} setDraft={setNavDraft} busy={busy} run={run} />
      )}
    </div>
  );
}

function NavEditor({ draft, setDraft, busy, run }: { draft: NavLink; setDraft: (n: NavLink | null) => void; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void }) {
  return (
    <form
      className="fixed inset-0 z-50 overflow-y-auto bg-noir/60 p-4 md:p-10"
      onSubmit={(e) => {
        e.preventDefault();
        void run(async () => { await saveNavLink({ data: draft }); setDraft(null); }, "Lien enregistré.");
      }}
    >
      <div className="mx-auto max-w-2xl bg-ivoire p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl">{draft.id ? "Modifier" : "Créer"} un lien</h2>
          <button type="button" aria-label="Fermer" onClick={() => setDraft(null)}><X /></button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="kicker">Libellé<input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} className={field} /></label>
          <label className="kicker">Destination (chemin ou https)<input value={draft.href} onChange={(e) => setDraft({ ...draft, href: e.target.value })} className={field} placeholder="/ ou https://" /></label>
          <label className="kicker">Groupe<input value={draft.group_name} onChange={(e) => setDraft({ ...draft, group_name: e.target.value })} className={field} /></label>
          <label className="kicker">Clé de menu (facultatif)<input value={draft.mega_key ?? ""} onChange={(e) => setDraft({ ...draft, mega_key: e.target.value || null })} className={field} placeholder="aime-os" /></label>
        </div>
        <div className="mt-6 flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.enabled} onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })} /> Activé</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.external} onChange={(e) => setDraft({ ...draft, external: e.target.checked })} /> Lien externe</label>
        </div>
        <div className="mt-8 flex justify-end gap-3">
          <button type="button" onClick={() => setDraft(null)} className="h-12 px-4 text-sm">Annuler</button>
          <button disabled={busy} className="press flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire disabled:opacity-50"><Save size={14} /> Enregistrer</button>
        </div>
      </div>
    </form>
  );
}

// ── Pages ───────────────────────────────────────────────────────────────────
function PagesTab({
  pages, busy, run, move, pageDraft, setPageDraft,
}: {
  pages: Page[];
  busy: boolean;
  run: (a: () => Promise<unknown>, ok: string) => void;
  move: (i: number, d: number, items: { id: number }[]) => void;
  pageDraft: Page | null;
  setPageDraft: (p: Page | null) => void;
}) {
  return (
    <div className="space-y-3">
      {pages.map((page, index) => (
        <div key={page.id} className="grid items-center gap-3 border border-noir/10 bg-ivoire p-4 md:grid-cols-[1fr_auto]">
          <div className="flex items-center gap-3">
            <span className={`h-2 w-2 rounded-full ${page.published ? "bg-architecture" : "bg-gris"}`} />
            <span className="font-medium">{page.title}</span>
            <span className="kicker text-gris">/{page.slug}</span>
            <span className="kicker text-gris">{page.blocks.length} blocs</span>
          </div>
          <div className="flex items-center gap-1 text-gris">
            <button type="button" className="grid h-9 w-9 place-items-center disabled:opacity-30" disabled={index === 0} onClick={() => move(index, -1, pages)}><ArrowUpRight className="-rotate-45" size={14} /></button>
            <button type="button" className="grid h-9 w-9 place-items-center disabled:opacity-30" disabled={index === pages.length - 1} onClick={() => move(index, 1, pages)}><ArrowUpRight className="rotate-45" size={14} /></button>
            <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => setPageDraft({ ...page, blocks: page.blocks.map((b) => ({ ...b })) })}><Pencil size={14} /></button>
            <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => { if (confirm("Supprimer cette page ?")) void run(() => deletePage({ data: page.id }), "Page supprimée."); }}><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
      {pages.length === 0 && <p className="py-12 text-sm text-gris">Aucune page. Créez une première page.</p>}
      {pageDraft && (
        <PageEditor draft={pageDraft} setDraft={setPageDraft} busy={busy} run={run} onImage={async (f, apply) => { try { apply(await compressImage(f)); } catch { /* ignore */ } }} />
      )}
    </div>
  );
}

const BLOCK_TYPES: { type: PageBlock["type"]; label: string }[] = [
  { type: "heading", label: "Titre" },
  { type: "text", label: "Texte" },
  { type: "image", label: "Image" },
  { type: "video", label: "Vidéo" },
  { type: "gallery", label: "Galerie" },
  { type: "features", label: "Liste (points)" },
  { type: "link", label: "Bouton" },
];

function PageEditor({ draft, setDraft, busy, run, onImage }: { draft: Page; setDraft: (p: Page | null) => void; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void; onImage: (f: File, apply: (u: string) => void) => Promise<void> }) {
  const updateBlock = (index: number, patch: Partial<PageBlock>) =>
    setDraft({ ...draft, blocks: draft.blocks.map((b, i) => (i === index ? { ...b, ...patch } : b)) });
  const removeBlock = (index: number) => setDraft({ ...draft, blocks: draft.blocks.filter((_, i) => i !== index) });
  const moveBlock = (index: number, dir: number) => {
    const next = index + dir;
    if (next < 0 || next >= draft.blocks.length) return;
    const copy = [...draft.blocks];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    setDraft({ ...draft, blocks: copy });
  };
  return (
    <form
      className="fixed inset-0 z-50 overflow-y-auto bg-noir/60 p-4 md:p-10"
      onSubmit={(e) => {
        e.preventDefault();
        void run(async () => { await savePage({ data: draft }); setDraft(null); }, "Page enregistrée.");
      }}
    >
      <div className="mx-auto max-w-3xl bg-ivoire p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl">{draft.id ? "Modifier" : "Créer"} une page</h2>
          <button type="button" aria-label="Fermer" onClick={() => setDraft(null)}><X /></button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="kicker">Titre<input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={field} /></label>
          <label className="kicker">Slug (chemin)<input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} className={field} /></label>
        </div>
        <label className="mt-4 block kicker">Sous-titre<textarea value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} rows={2} className={field} /></label>
        <label className="mt-4 block kicker">
          Forme
          <select value={draft.layout} onChange={(e) => setDraft({ ...draft, layout: e.target.value })} className={field}>
            <option value="standard">Standard</option>
            <option value="hero">Héro</option>
            <option value="galerie">Galerie</option>
          </select>
        </label>
        <div className="mt-6 border-t border-noir/12 pt-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="kicker text-gris">Blocs (glisser-déposer : réorganiser ci-dessous)</p>
            <select
              className="kicker border-b border-noir/20 bg-transparent py-1 outline-none"
              defaultValue=""
              onChange={(e) => {
                if (!e.target.value) return;
                setDraft({ ...draft, blocks: [...draft.blocks, { type: e.target.value as PageBlock["type"] }], });
                e.target.value = "";
              }}
            >
              <option value="">Ajouter un bloc…</option>
              {BLOCK_TYPES.map((b) => <option key={b.type} value={b.type}>{b.label}</option>)}
            </select>
          </div>
          <div className="space-y-3">
            {draft.blocks.map((block, index) => (
              <div key={index} className="rounded-xl border border-noir/12 bg-blanc/50 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="kicker text-architecture">{BLOCK_TYPES.find((b) => b.type === block.type)?.label ?? block.type}</span>
                  <div className="flex items-center gap-1 text-gris">
                    <button type="button" className="grid h-8 w-8 place-items-center disabled:opacity-30" disabled={index === 0} onClick={() => moveBlock(index, -1)}><ArrowUpRight className="-rotate-45" size={13} /></button>
                    <button type="button" className="grid h-8 w-8 place-items-center disabled:opacity-30" disabled={index === draft.blocks.length - 1} onClick={() => moveBlock(index, 1)}><ArrowUpRight className="rotate-45" size={13} /></button>
                    <button type="button" className="grid h-8 w-8 place-items-center" onClick={() => removeBlock(index)}><Trash2 size={13} /></button>
                  </div>
                </div>
                <BlockFields block={block} onImage={onImage} update={(patch) => updateBlock(index, patch)} />
              </div>
            ))}
            {draft.blocks.length === 0 && <p className="py-8 text-center text-sm text-gris">Aucun bloc. Aucune section vide n’apparaît publiquement.</p>}
          </div>
        </div>
        <label className="mt-6 flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} /> Publier</label>
        <div className="mt-8 flex justify-end gap-3">
          <button type="button" onClick={() => setDraft(null)} className="h-12 px-4 text-sm">Annuler</button>
          <button disabled={busy} className="press flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire disabled:opacity-50"><Save size={14} /> Enregistrer</button>
        </div>
      </div>
    </form>
  );
}

function BlockFields({ block, onImage, update }: { block: PageBlock; onImage: (f: File, apply: (u: string) => void) => Promise<void>; update: (patch: Partial<PageBlock>) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(block.type === "heading" || block.type === "link") && (
        <label className="kicker">{block.type === "link" ? "Libellé du bouton" : "Titre"}<input value={block.title ?? ""} onChange={(e) => update({ title: e.target.value })} className={fieldSm} /></label>
      )}
      {(block.type === "text" || block.type === "link") && (
        <label className="kicker">{block.type === "text" ? "Texte" : "Destination https"}
          {block.type === "text"
            ? <textarea value={block.body ?? ""} onChange={(e) => update({ body: e.target.value })} rows={3} className={fieldSm} />
            : <input value={block.link ?? ""} onChange={(e) => update({ link: e.target.value })} className={fieldSm} placeholder="https://" />}
        </label>
      )}
      {block.type === "image" && (
        <div className="md:col-span-2">
          <label className="kicker">Image
            <input type="file" accept="image/*" className="mt-2 block text-sm normal-case tracking-normal" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onImage(f, (u) => update({ image: u })); }} />
          </label>
          {block.image && <img src={block.image} alt="" className="mt-3 h-24 w-40 object-cover" />}
        </div>
      )}
      {block.type === "video" && (
        <label className="kicker md:col-span-2">Vidéo (URL embed)<input value={block.video ?? ""} onChange={(e) => update({ video: e.target.value })} className={fieldSm} placeholder="https://" /></label>
      )}
      {(block.type === "gallery" || block.type === "features") && (
        <label className="kicker md:col-span-2">
          {block.type === "gallery" ? "Images (une URL par ligne)" : "Points (un par ligne)"}
          <textarea
            value={(block.items ?? []).join("\n")}
            onChange={(e) => update({ items: e.target.value.split("\n").filter(Boolean) })}
            rows={4}
            className={fieldSm}
          />
        </label>
      )}
    </div>
  );
}

// ── Créations ───────────────────────────────────────────────────────────────
const PROJECT_TEXT_BLOCKS: [keyof ProjectContent, string][] = [
  ["context", "Contexte & problématique"],
  ["process", "Hypothèse & processus"],
  ["mechanism", "Mécanisme imaginé"],
  ["limits", "Limites actuelles"],
  ["next", "Prochaines étapes"],
  ["skills", "Compétences recherchées"],
  ["vision", "Vision du concepteur"],
  ["fonctionnalités", "Fonctionnalités"],
  ["technologies", "Technologies"],
  ["évolution", "Évolution"],
  ["historique", "Historique des versions"],
  ["estimation", "Estimation documentée"],
  ["objectif", "Objectif de financement"],
  ["faq", "Questions fréquentes"],
  ["comparaison", "Comparaison"],
];

function CreationsTab({
  projects, busy, run, move, projectDraft, setProjectDraft, onImage,
}: {
  projects: Project[];
  busy: boolean;
  run: (a: () => Promise<unknown>, ok: string) => void;
  move: (i: number, d: number, items: { id: number }[]) => void;
  projectDraft: ProjectDraft | null;
  setProjectDraft: (p: ProjectDraft | null) => void;
  onImage: (f: File, apply: (u: string) => void) => void;
}) {
  return (
    <div className="space-y-3">
      {projects.map((project, index) => (
        <div key={project.id} className="grid gap-4 border border-noir/10 bg-ivoire p-4 md:grid-cols-[7rem_1fr_auto] md:items-center">
          <div className="ratio-wide overflow-hidden bg-voile">{project.image_url && <img src={project.image_url} alt="" className="h-full w-full object-cover" />}</div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-medium">{project.title}</h2>
              <span className={`h-2 w-2 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}`} />
              <span className="kicker text-gris">{project.category}</span>
            </div>
            <p className="mt-1 text-sm text-gris">{project.status} · {project.year} · {project.published ? "Publié" : "Brouillon"}</p>
          </div>
          <div className="flex items-center gap-1 text-gris">
            <button type="button" className="grid h-11 w-11 place-items-center disabled:opacity-30" disabled={index === 0} onClick={() => move(index, -1, projects)}><ArrowUpRight className="-rotate-45" size={16} /></button>
            <button type="button" className="grid h-11 w-11 place-items-center disabled:opacity-30" disabled={index === projects.length - 1} onClick={() => move(index, 1, projects)}><ArrowUpRight className="rotate-45" size={16} /></button>
            <button type="button" className="grid h-11 w-11 place-items-center" onClick={() => setProjectDraft({ ...project, content: project.content || {} })}><Pencil size={16} /></button>
            <button type="button" className="grid h-11 w-11 place-items-center" onClick={() => { if (confirm("Supprimer définitivement ce projet ?")) void run(() => deleteProject({ data: project.id }), "Projet supprimé."); }}><Trash2 size={16} /></button>
          </div>
        </div>
      ))}
      {projects.length === 0 && <p className="py-12 text-sm text-gris">Aucun projet. Ajoutez une première création.</p>}
      {projectDraft && (
        <ProjectEditor draft={projectDraft} setDraft={setProjectDraft} busy={busy} run={run} onImage={onImage} />
      )}
    </div>
  );
}

function ProjectEditor({ draft, setDraft, busy, run, onImage }: { draft: ProjectDraft; setDraft: (p: ProjectDraft | null) => void; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void; onImage: (f: File, apply: (u: string) => void) => void }) {
  return (
    <form
      className="fixed inset-0 z-50 overflow-y-auto bg-noir/60 p-4 md:p-10"
      onSubmit={(e) => {
        e.preventDefault();
        void run(async () => { await saveProject({ data: draft }); setDraft(null); }, "Création enregistrée.");
      }}
    >
      <div className="mx-auto max-w-3xl bg-ivoire p-6 md:p-10">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <span className="kicker text-gris">{draft.id ? "Modifier" : "Créer"}</span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">{draft.title || "Nouvelle création"}</h2>
          </div>
          <button type="button" aria-label="Fermer" onClick={() => setDraft(null)}><X /></button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="kicker">Titre<input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={field} /></label>
          <label className="kicker">Slug<input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} className={field} /></label>
          <label className="kicker">Catégorie
            <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className={field}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="kicker">État
            <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })} className={field}>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <label className="kicker">Année<input value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} className={field} /></label>
          <label className="kicker">Format
            <select value={draft.size} onChange={(e) => setDraft({ ...draft, size: e.target.value })} className={field}>{SIZES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
        </div>
        <label className="mt-5 block kicker">Présentation<textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={3} className={field} /></label>
        <label className="mt-5 block kicker">Image
          <input type="file" accept="image/*" className="mt-2 block text-sm normal-case tracking-normal" onChange={(e) => { const f = e.target.files?.[0]; if (f) onImage(f, (u) => setDraft({ ...draft, image_url: u })); }} />
        </label>
        {draft.image_url && <div className="mt-4 flex items-center gap-4"><img src={draft.image_url} alt="" className="h-20 w-28 object-cover" /><button type="button" className="text-sm underline" onClick={() => setDraft({ ...draft, image_url: "" })}>Retirer</button></div>}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {PROJECT_TEXT_BLOCKS.map(([key, label]) => (
            <label key={key} className="kicker">{label}
              <textarea value={draft.content[key] ?? ""} onChange={(e) => setDraft({ ...draft, content: { ...draft.content, [key]: e.target.value } })} rows={3} className={field} />
            </label>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="kicker">Lien prototype https<input value={draft.content.link ?? ""} onChange={(e) => setDraft({ ...draft, content: { ...draft.content, link: e.target.value } })} className={field} placeholder="https://" /></label>
          <label className="kicker">Vidéo (YouTube, Vimeo, Drive, .mp4)<input value={draft.content.video ?? ""} onChange={(e) => setDraft({ ...draft, content: { ...draft.content, video: e.target.value } })} className={field} placeholder="https://" /></label>
          <label className="kicker">Modalité (artothèque)
            <select value={draft.content.modalité ?? ""} onChange={(e) => setDraft({ ...draft, content: { ...draft.content, modalité: e.target.value } })} className={field}>
              <option value="">—</option>
              {ARTO_MODALITÉS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="kicker">Entrée (artothèque)
            <select value={draft.content.entrée ?? ""} onChange={(e) => setDraft({ ...draft, content: { ...draft.content, entrée: e.target.value } })} className={field}>
              <option value="">— (par défaut)</option>
              {ARTO_ENTRIES.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
        </div>

        <label className="mt-6 block kicker">Galerie (URLs, une par ligne)
          <textarea value={(draft.content.gallery ?? []).join("\n")} onChange={(e) => setDraft({ ...draft, content: { ...draft.content, gallery: e.target.value.split("\n").filter(Boolean) } })} rows={3} className={field} />
        </label>

        <div className="mt-6 flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} /> Mettre en avant</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} /> Publier</label>
        </div>
        <div className="mt-8 flex justify-end gap-3">
          <button type="button" onClick={() => setDraft(null)} className="h-12 px-4 text-sm">Annuler</button>
          <button disabled={busy} className="press flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire disabled:opacity-50"><Save size={14} /> Enregistrer</button>
        </div>
      </div>
    </form>
  );
}

// ── Technologies ────────────────────────────────────────────────────────────
function TechnologiesTab({
  technologies, busy, run, move, techDraft, setTechDraft,
}: {
  technologies: Technology[];
  busy: boolean;
  run: (a: () => Promise<unknown>, ok: string) => void;
  move: (i: number, d: number, items: { id: number }[]) => void;
  techDraft: Technology | null;
  setTechDraft: (t: Technology | null) => void;
}) {
  return (
    <div className="space-y-3">
      {technologies.map((tech, index) => (
        <div key={tech.id} className="grid items-center gap-3 border border-noir/10 bg-ivoire p-4 md:grid-cols-[1fr_auto]">
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full" style={{ background: tech.color }} />
            <span className="font-medium">{tech.name}</span>
            <span className="kicker text-gris">{tech.category}</span>
            <span className={`h-2 w-2 rounded-full ${tech.development_state === "Disponible" ? "bg-architecture" : "bg-ciel"}`} />
            <span className="kicker text-gris">{tech.development_state}</span>
          </div>
          <div className="flex items-center gap-1 text-gris">
            <button type="button" className="grid h-9 w-9 place-items-center disabled:opacity-30" disabled={index === 0} onClick={() => move(index, -1, technologies)}><ArrowUpRight className="-rotate-45" size={14} /></button>
            <button type="button" className="grid h-9 w-9 place-items-center disabled:opacity-30" disabled={index === technologies.length - 1} onClick={() => move(index, 1, technologies)}><ArrowUpRight className="rotate-45" size={14} /></button>
            <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => setTechDraft({ ...tech, applications: [...tech.applications] })}><Pencil size={14} /></button>
            <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => { if (confirm("Supprimer cette technologie ?")) void run(() => deleteTechnology({ data: tech.id }), "Technologie supprimée."); }}><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
      {technologies.length === 0 && <p className="py-12 text-sm text-gris">Aucune technologie.</p>}
      {techDraft && (
        <TechEditor draft={techDraft} setDraft={setTechDraft} busy={busy} run={run} />
      )}
    </div>
  );
}

function TechEditor({ draft, setDraft, busy, run }: { draft: Technology; setDraft: (t: Technology | null) => void; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void }) {
  return (
    <form
      className="fixed inset-0 z-50 overflow-y-auto bg-noir/60 p-4 md:p-10"
      onSubmit={(e) => {
        e.preventDefault();
        void run(async () => { await saveTechnology({ data: draft }); setDraft(null); }, "Technologie enregistrée.");
      }}
    >
      <div className="mx-auto max-w-2xl bg-ivoire p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl">{draft.id ? "Modifier" : "Créer"} une technologie</h2>
          <button type="button" aria-label="Fermer" onClick={() => setDraft(null)}><X /></button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="kicker">Nom<input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={field} /></label>
          <label className="kicker">Slogan<input value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} className={field} /></label>
          <label className="kicker">Catégorie
            <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className={field}>{TECH_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="kicker">Couleur (identité)<input value={draft.color} onChange={(e) => setDraft({ ...draft, color: e.target.value })} className={field} /></label>
          <label className="kicker">État de développement
            <select value={draft.development_state} onChange={(e) => setDraft({ ...draft, development_state: e.target.value })} className={field}>{TECH_STATES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <label className="kicker">Démonstration (URL)
            <input value={draft.demo} onChange={(e) => setDraft({ ...draft, demo: e.target.value })} className={field} placeholder="https://" />
          </label>
        </div>
        <label className="mt-5 block kicker">Le principe<textarea value={draft.principle} onChange={(e) => setDraft({ ...draft, principle: e.target.value })} rows={3} className={field} /></label>
        <label className="mt-4 block kicker">L’utilité<textarea value={draft.utility} onChange={(e) => setDraft({ ...draft, utility: e.target.value })} rows={3} className={field} /></label>
        <label className="mt-4 block kicker">Le fonctionnement<textarea value={draft.mechanism} onChange={(e) => setDraft({ ...draft, mechanism: e.target.value })} rows={3} className={field} /></label>
        <label className="mt-4 block kicker">Les limites<textarea value={draft.limits} onChange={(e) => setDraft({ ...draft, limits: e.target.value })} rows={3} className={field} /></label>
        <label className="mt-4 block kicker">Applications concernées (une par ligne)
          <textarea value={draft.applications.join("\n")} onChange={(e) => setDraft({ ...draft, applications: e.target.value.split("\n").filter(Boolean) })} rows={3} className={field} />
        </label>
        <div className="mt-6 flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} /> Publier</label>
        </div>
        <div className="mt-8 flex justify-end gap-3">
          <button type="button" onClick={() => setDraft(null)} className="h-12 px-4 text-sm">Annuler</button>
          <button disabled={busy} className="press flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire disabled:opacity-50"><Save size={14} /> Enregistrer</button>
        </div>
      </div>
    </form>
  );
}

// ── Métiers ─────────────────────────────────────────────────────────────────
function MetiersTab({ json, setJson, busy, run }: { json: string; setJson: (j: string) => void; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void }) {
  return (
    <div className="max-w-3xl border border-noir/10 bg-ivoire p-6 md:p-9">
      <p className="text-sm leading-relaxed text-gris">
        Les pages Métiers. Chaque métier reconnaît ses besoins et les outils pertinents. Le format JSON ci-dessous est administrable ; la liste par défaut reste disponible si elle est vide.
      </p>
      <label className="mt-6 block kicker">Configuration (JSON)
        <textarea value={json} onChange={(e) => setJson(e.target.value)} rows={18} className="mt-2 w-full border border-noir/15 bg-nacre p-4 font-mono text-xs leading-relaxed outline-none focus:border-architecture" />
      </label>
      <button disabled={busy} className="press mt-5 flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire disabled:opacity-50"
        onClick={() => void run(async () => {
          JSON.parse(json); // validate before save
          await saveContents({ data: [{ key: "metiers_config", value: json }] });
        }, "Configuration des métiers enregistrée.")}
      >
        <Save size={14} /> Enregistrer
      </button>
      <p className="mt-3 text-xs text-gris">Un JSON invalide bloque l’enregistrement.</p>
    </div>
  );
}

// ── Artothèque ──────────────────────────────────────────────────────────────
function ArtothèqueTab({ projects, busy, run }: { projects: Project[]; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void }) {
  return (
    <div className="space-y-3">
      <p className="max-w-2xl text-sm leading-relaxed text-gris">
        Catalogue vivant. Chaque création porte son état, sa modalité d’accès et ses estimations documentées. Les estimations ne sont jamais confondues avec des prix réels.
      </p>
      {projects.map((project) => (
        <ArtothèqueRow key={project.id} project={project} busy={busy} run={run} />
      ))}
      {projects.length === 0 && <p className="py-12 text-sm text-gris">Aucune création publiée ou à publier.</p>}
    </div>
  );
}

function ArtothèqueRow({ project, busy, run }: { project: Project; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void }) {
  const c = project.content || {};
  const update = (patch: Partial<ProjectContent>) =>
    run(() => saveProject({ data: { id: project.id, title: project.title, slug: project.slug, category: project.category, year: project.year, status: project.status, image_url: project.image_url, description: project.description, size: project.size, featured: project.featured, published: project.published, content: { ...c, ...patch } } }), "Fiche artothèque enregistrée.");
  return (
    <div className="grid gap-4 border border-noir/10 bg-ivoire p-4 md:grid-cols-[7rem_1fr]">
      <div className="ratio-square overflow-hidden bg-voile">{project.image_url && <img src={project.image_url} alt="" className="h-full w-full object-cover" />}</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}`} />
          <span className="font-medium">{project.title}</span>
          <span className="kicker text-gris">{project.status}</span>
        </div>
        <label className="kicker">Modalité
          <select value={c.modalité ?? ""} onChange={(e) => update({ modalité: e.target.value })} className={fieldSm} disabled={busy}>
            <option value="">—</option>
            {ARTO_MODALITÉS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label className="kicker">Entrée
          <select value={c.entrée ?? ""} onChange={(e) => update({ entrée: e.target.value })} className={fieldSm} disabled={busy}>
            <option value="">— (par défaut)</option>
            {ARTO_ENTRIES.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label className="kicker">Estimation documentée
          <input value={c.estimation ?? ""} onChange={(e) => update({ estimation: e.target.value })} className={fieldSm} placeholder="méthode + chiffre" disabled={busy} />
        </label>
        <label className="kicker sm:col-span-2">Objectif de financement
          <input value={c.objectif ?? ""} onChange={(e) => update({ objectif: e.target.value })} className={fieldSm} disabled={busy} />
        </label>
      </div>
    </div>
  );
}

// ── Médias ─────────────────────────────────────────────────────────────────
function MediasTab({ bundle }: { bundle: AtelierBundle }) {
  const medias = collectMedia(bundle);
  return (
    <div>
      <p className="max-w-2xl text-sm leading-relaxed text-gris">
        Référence des médias utilisés sur le site. Les images sont stockées soit en URL, soit en fichier importé dans l’atelier.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {medias.map((m, i) => (
          <figure key={`${m.label}-${i}`} className="overflow-hidden rounded-xl border border-noir/10 bg-ivoire">
            <div className="ratio-square bg-voile">{m.url ? <img src={m.url} alt={m.label} className="h-full w-full object-cover" loading="lazy" /> : <div className="grid h-full place-items-center text-xs text-gris">vide</div>}</div>
            <figcaption className="p-2 text-[11px] text-gris">{m.label}</figcaption>
          </figure>
        ))}
        {medias.length === 0 && <p className="col-span-full py-12 text-sm text-gris">Aucun média.</p>}
      </div>
    </div>
  );
}

function collectMedia(bundle: AtelierBundle): { label: string; url: string }[] {
  const out: { label: string; url: string }[] = [];
  for (const [key, value] of Object.entries(bundle.content)) {
    if (value && value.startsWith("data:image") || /^https:\/\/.+\.(jpg|jpeg|png|webp|gif|mp4)$/i.test(value)) {
      out.push({ label: key.replaceAll("_", " "), url: value });
    }
  }
  for (const project of bundle.projects) {
    if (project.image_url) out.push({ label: `${project.title} · image`, url: project.image_url });
    for (const g of project.content?.gallery ?? []) out.push({ label: `${project.title} · galerie`, url: g });
  }
  return out;
}

// ── Manifeste / textes ─────────────────────────────────────────────────────
function ManifesteTab({ textKey, textValue, setTextKey, setTextValue, bundle, busy, run, onImage }: { textKey: string; textValue: string; setTextKey: (k: string) => void; setTextValue: (v: string) => void; bundle: AtelierBundle; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void; onImage: (f: File, apply: (u: string) => void) => void }) {
  return (
    <div className="max-w-3xl border border-noir/10 bg-ivoire p-6 md:p-9">
      <p className="text-sm text-gris">Manifeste, portrait et invitation. Le hero se modifie dans l’onglet Accueil.</p>
      <label className="mt-6 block kicker">Bloc
        <select value={textKey} onChange={(e) => { setTextKey(e.target.value); setTextValue(bundle.content[e.target.value] ?? ""); }} className={field}>
          {TEXT_KEYS.map((key) => <option key={key} value={key}>{labelFor(key)}</option>)}
        </select>
      </label>
      {textKey === "portrait_image" ? (
        <div>
          <label className="block kicker">Importer le portrait
            <input type="file" accept="image/*" className="mt-2 block text-sm normal-case tracking-normal" onChange={(e) => { const f = e.target.files?.[0]; if (f) onImage(f, setTextValue); }} />
          </label>
          {textValue && <div className="mt-4 flex items-center gap-4"><img src={textValue} alt="" className="h-24 w-20 object-cover" /><button type="button" className="text-sm underline" onClick={() => setTextValue("")}>Retirer</button></div>}
        </div>
      ) : (
        <textarea value={textValue} onChange={(e) => setTextValue(e.target.value)} rows={14} className="mt-5 w-full border border-noir/15 bg-nacre p-4 text-sm leading-relaxed outline-none focus:border-architecture" />
      )}
      <button disabled={busy} className="press mt-5 flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire disabled:opacity-50"
        onClick={() => void run(() => saveContents({ data: [{ key: textKey, value: textValue }] }), "Texte enregistré.")}>
        <Save size={14} /> Enregistrer
      </button>
    </div>
  );
}

// ── Messages ───────────────────────────────────────────────────────────────
function MessagesTab({ contributions, busy, run }: { contributions: AtelierBundle["contributions"]; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void }) {
  return (
    <div className="space-y-3">
      <p className="max-w-2xl text-sm text-gris">Ces messages viennent des formulaires publics. Ils ne sont jamais affichés sur le site.</p>
      {contributions.length === 0 ? (
        <p className="border border-noir/10 bg-ivoire p-8 text-sm text-gris">Aucun message pour l’instant.</p>
      ) : (
        contributions.map((item) => (
          <article key={item.id} className="border border-noir/10 bg-ivoire p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="kicker text-gris">{formatDate(item.created_at)} · {item.read ? "Lu" : "Nouveau"}</p>
                <h2 className="mt-2 text-lg">{item.name} <span className="text-sm font-normal text-gris">/ {item.email}</span></h2>
              </div>
              <div className="flex gap-4 text-sm">
                <button type="button" className="underline" onClick={() => void run(() => setContributionRead({ data: { id: item.id, read: !item.read } }), "Message mis à jour.")}>{item.read ? "Marquer nouveau" : "Marquer lu"}</button>
                <button type="button" className="text-gris underline" onClick={() => { if (confirm("Supprimer ce message ?")) void run(() => deleteContribution({ data: item.id }), "Message supprimé."); }}>Supprimer</button>
              </div>
            </div>
            <p className="mt-3 text-sm text-gris">{item.skill}{item.project ? ` · ${item.project}` : ""}</p>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{item.message}</p>
          </article>
        ))
      )}
    </div>
  );
}

// ── Sauvegarde ─────────────────────────────────────────────────────────────
function JournalTab({
  journal, busy, run, setDraft,
}: {
  journal: JournalEntry[];
  busy: boolean;
  run: (a: () => Promise<unknown>, ok: string) => void;
  setDraft: (j: Partial<JournalEntry> | null) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="max-w-2xl text-sm text-gris">Le journal de recherche. Les notes publiées apparaissent sur le site.</p>
        <button type="button" onClick={() => setDraft({ title: "", body: "", image_url: "", published: false, project_id: null })} className="press flex h-12 items-center gap-2 bg-noir px-4 kicker text-ivoire">
          <Plus size={14} /> Nouvelle note
        </button>
      </div>
      {journal.map((entry) => (
        <article key={entry.id} className="flex flex-wrap items-start justify-between gap-4 border border-noir/10 bg-ivoire p-5">
          <div>
            <p className="kicker text-gris">{formatDate(entry.created_at)} · {entry.published ? "Publié" : "Brouillon"}</p>
            <h2 className="mt-2 text-xl">{entry.title}</h2>
            <p className="mt-2 max-w-2xl text-sm text-gris">{entry.body}</p>
          </div>
          <div className="flex">
            <button type="button" className="grid h-11 w-11 place-items-center" onClick={() => setDraft(entry)}><Pencil size={16} /></button>
            <button type="button" className="grid h-11 w-11 place-items-center" onClick={() => { if (confirm("Supprimer cette note ?")) void run(() => deleteJournal({ data: entry.id }), "Note supprimée."); }}><Trash2 size={16} /></button>
          </div>
        </article>
      ))}
      {journal.length === 0 && <p className="py-12 text-sm text-gris">Aucune note.</p>}
    </div>
  );
}

function SauvegardeTab({ busy, run, exportData, setExportData, setNotice }: { busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void; exportData: string; setExportData: (s: string) => void; setNotice: (s: string) => void }) {
  return (
    <div className="max-w-3xl border border-noir/10 bg-ivoire p-7">
      <p className="text-sm leading-relaxed text-gris">
        Export du hero, des textes, des projets, du journal, des technologies, de la navigation, des sections et des pages. Les messages privés ne sont pas inclus.
      </p>
      <button type="button" onClick={() => void run(async () => { setExportData(JSON.stringify(await exportArchive(), null, 2)); }, "Export prêt.")} className="press mt-6 flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
        <Download size={14} /> Préparer un export
      </button>
      <label className="mt-6 block text-sm text-gris">Importer une sauvegarde JSON
        <input type="file" accept="application/json,.json" className="mt-2 block text-sm" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; void run(async () => { const parsed = JSON.parse(await f.text()); const r = await importArchive({ data: parsed }); setNotice(`Import fusionné : projets ${r.imported.projects}, journal ${r.imported.journal}, technologies ${r.imported.technologies}, nav ${r.imported.nav}, sections ${r.imported.sections}, pages ${r.imported.pages}.`); }, "Import terminé."); }} />
      </label>
      {exportData && (
        <>
          <textarea readOnly value={exportData} rows={12} className="mt-5 w-full border border-noir/15 bg-nacre p-3 font-mono text-xs" />
          <button type="button" onClick={() => { const blob = new Blob([exportData], { type: "application/json" }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = `aime-export-${new Date().toISOString().slice(0, 10)}.json`; link.click(); URL.revokeObjectURL(link.href); }} className="press mt-3 flex h-11 items-center gap-2 border border-noir/30 px-4 text-sm">
            <Download size={14} /> Télécharger le JSON
          </button>
        </>
      )}
    </div>
  );
}

// ── Journal editor (used by the journal tab via a hidden trigger) ──────────
function JournalEditor({ draft, setDraft, busy, run, projects }: { draft: Partial<JournalEntry>; setDraft: (j: Partial<JournalEntry> | null) => void; busy: boolean; run: (a: () => Promise<unknown>, ok: string) => void; projects: Project[] }) {
  return (
    <form className="fixed inset-0 z-50 grid place-items-center bg-noir/60 p-4" onSubmit={(e) => { e.preventDefault(); void run(async () => { await saveJournal({ data: { id: draft.id, title: draft.title, body: draft.body, image_url: draft.image_url, project_id: draft.project_id, published: draft.published } }); setDraft(null); }, "Note enregistrée."); }}>
      <div className="w-full max-w-xl bg-ivoire p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl">Note de journal</h2>
          <button type="button" aria-label="Fermer" onClick={() => setDraft(null)}><X /></button>
        </div>
        <input required value={draft.title ?? ""} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Titre" className="mb-4 w-full border-b border-noir/20 bg-transparent py-3 text-lg outline-none" />
        <textarea required value={draft.body ?? ""} onChange={(e) => setDraft({ ...draft, body: e.target.value })} placeholder="Note" rows={6} className="w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none" />
        <input value={draft.image_url ?? ""} onChange={(e) => setDraft({ ...draft, image_url: e.target.value })} placeholder="URL image https, facultatif" className="mt-4 w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none" />
        <select value={draft.project_id ?? ""} onChange={(e) => setDraft({ ...draft, project_id: e.target.value ? Number(e.target.value) : null })} className="mt-4 w-full border-b border-noir/20 bg-transparent py-3 text-sm">
          <option value="">Relier à un projet (facultatif)</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
        <label className="mt-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(draft.published)} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} /> Publier cette note</label>
        <button disabled={busy} className="press mt-6 h-12 bg-noir px-5 kicker text-ivoire disabled:opacity-50">Enregistrer</button>
      </div>
    </form>
  );
}
