import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { ArrowUpRight, Plus, X, RotateCcw, Settings } from "lucide-react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { OWNER_EMAIL } from "@/lib/atelier/constants";

/**
 * PRISME — Le + universel (§3–§6).
 *
 * Trois représentations d'une même architecture : le site présente, l'Atelier
 * conçoit, le bureau utilise. Le mécanisme de transformation entre elles est
 * PRISME. Ce composant est la porte d'entrée universelle : un + flottant,
 * discret, fixe, qui devient capsule AI + ME au premier clic, puis déclenche
 * la transformation du site en bureau intelligent.
 *
 * Conservation stricte de la direction artistique : translucide, respiration
 * lumineuse discrète, rosace officielle, respect de prefers-reduced-motion.
 * Aucune 3D, aucun moteur non connecté — la transformation suggère les couches
 * de l'architecture AIME sans prétendre exécuter quoi que ce soit.
 */

type Phase = "closed" | "capsule" | "transforming" | "desktop";

const EXAMPLES = [
  "Je suis photographe de mariage.",
  "Je dirige une entreprise.",
  "Nous allons nous marier.",
  "Je suis musicien.",
  "Je représente une association.",
  "Je souhaite organiser ma vie personnelle.",
];

/** Modèles et règles extensibles — registre local, pas de moteur distant. */
const TEMPLATES: { match: RegExp; label: string; folders: string[] }[] = [
  {
    match: /mariage|invit|prestataire|noce/i,
    label: "Mariage",
    folders: ["Notre mariage", "Nos invités", "Nos prestataires", "Notre budget", "Notre programme", "Nos souvenirs"],
  },
  {
    match: /entreprise|compagnie|collaborateur|client|entreprise/i,
    label: "Entreprise",
    folders: ["Mon entreprise", "Mes collaborateurs", "Mes clients", "Mes documents", "Mes projets", "Mes autorisations"],
  },
  {
    match: /photograph|galerie|client|prestation|devis/i,
    label: "Photographe",
    folders: ["Mes clients", "Mes prestations", "Mes galeries", "Mes devis", "Mes disponibilités"],
  },
  {
    match: /musique|musicien|album|concert|agenda/i,
    label: "Musicien",
    folders: ["Mon répertoire", "Mes concerts", "Mes enregistrements", "Mes partenariats", "Mon agenda"],
  },
  {
    match: /association|collectif|benevole|asso/i,
    label: "Association",
    folders: ["Notre projet", "Mes adhérents", "Nos événements", "Nos comptes", "Notre communication"],
  },
  {
    match: /personnel|vie perso|famille|memoir|organisation/i,
    label: "Vie personnelle",
    folders: ["Mon quotidien", "Mes proches", "Mes projets", "Mes notes", "Mes souvenirs"],
  },
];

/** Correspondance jumeau numérique (§6) — rubriques du site → dossiers du bureau. */
function buildJumeau(intention: string): string[] {
  const base = [
    "Accueil",
    "Dossiers intelligents",
    "Technologies",
    "Artothèque",
    "Métiers",
    "Manifeste",
  ];
  const matched = TEMPLATES.find((t) => t.match.test(intention));
  return matched ? [...matched.folders] : [...base];
}

const STORAGE_KEY = "aime-prism-desktop-v1";

interface DesktopState {
  folders: { id: string; name: string }[];
}

function loadDesktop(intention: string): DesktopState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DesktopState;
      if (parsed && Array.isArray(parsed.folders)) return parsed;
    }
  } catch {
    /* ignore — rebuild below */
  }
  const folders = buildJumeau(intention).map((name, i) => ({
    id: `f${i}-${Math.random().toString(36).slice(2, 7)}`,
    name,
  }));
  const state: DesktopState = { folders };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  return state;
}

/** Rosace officielle — réutilisée, discrète, animation respectueuse. */
function Rosace({ spinning = true }: { spinning?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Rosace AIME">
      <defs>
        <linearGradient id="prismRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#50BFFF" />
          <stop offset="50%" stopColor="#61E9C8" />
          <stop offset="100%" stopColor="#B5A2FF" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="44" fill="none" stroke="url(#prismRing)" strokeWidth="1.5" strokeDasharray="2 5" strokeLinecap="round" className={spinning ? "prism-spin" : ""} />
      <circle cx="50" cy="50" r="34" fill="none" stroke="#0a0a0a" strokeOpacity="0.12" strokeWidth="1" />
      {[
        { x: 50, y: 6, c: "#50BFFF" },
        { x: 94, y: 50, c: "#61E9C8" },
        { x: 50, y: 94, c: "#B5A2FF" },
        { x: 6, y: 50, c: "#F68BC9" },
      ].map((p, i) => (
        <g key={i}>
          <line x1="50" y1="50" x2={p.x} y2={p.y} stroke={p.c} strokeWidth="1" strokeOpacity="0.4" />
          <circle cx={p.x} cy={p.y} r="5" fill="#fbfbf9" stroke={p.c} strokeWidth="1.2" />
        </g>
      ))}
      <style>{`
        .prism-spin { transform-origin: 50px 50px; animation: prism-spin 48s linear infinite; }
        @keyframes prism-spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .prism-spin { animation: none; } }
      `}</style>
    </svg>
  );
}

/** La capsule AI + ME — déploiement horizontal du + (§4). */
function Capsule({ onSubmit, onClose, onEmpty }: { onSubmit: (v: string) => void; onClose: () => void; onEmpty: () => void }) {
  const [value, setValue] = useState("");
  const [recognized, setRecognized] = useState<string | null>(null);

  useEffect(() => {
    const t = TEMPLATES.find((tpl) => tpl.match.test(value));
    setRecognized(t ? t.label : null);
  }, [value]);

  const submit = () => {
    const v = value.trim();
    if (!v) {
      onEmpty();
      return;
    }
    onSubmit(v);
  };

  return (
    <div className="pointer-events-auto flex animate-prism-expand items-center gap-3 rounded-full border border-noir/15 bg-ivoire/95 px-3 py-2.5 shadow-[0_24px_60px_-24px_rgba(10,10,10,0.4)] backdrop-blur-xl">
      <div className="flex items-center gap-2 px-2">
        <span className="text-sm font-bold tracking-tight text-intelligente">AI</span>
        <Plus size={16} className="text-architecture" strokeWidth={2.5} />
        <span className="text-sm font-bold tracking-tight text-memoire">ME</span>
      </div>
      <div className="h-7 w-px bg-noir/10" />
      <div className="flex flex-col gap-1">
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            if (e.key === "Escape") onClose();
          }}
          placeholder="Quel monde souhaitez-vous organiser ?"
          className="w-56 bg-transparent text-sm font-medium tracking-tight text-noir outline-none placeholder:text-gris sm:w-72"
          aria-label="Saisir votre intention"
        />
        {recognized && (
          <button
            type="button"
            onClick={() => onSubmit(`${recognized} — organisation adaptée`)}
            className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-architecture"
          >
            <span className="inline-block h-2 w-2 rounded-full border border-architecture/60 bg-architecture/20" />
            Organisation adaptée — {recognized}
          </button>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onEmpty}
          className="kicker press rounded-full px-3 py-1.5 text-gris transition hover:bg-noir/5 hover:text-noir"
        >
          Bureau vide
        </button>
        <button
          type="button"
          onClick={submit}
          className="press inline-flex items-center gap-1 rounded-full bg-noir px-4 py-1.5 kicker text-ivoire"
        >
          Commencer <ArrowUpRight size={13} />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la capsule"
          className="grid h-8 w-8 place-items-center rounded-full text-gris transition hover:bg-noir/5 hover:text-noir"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}

/** La transformation PRISME — séquence visuelle (§5). Respecte reduced-motion. */
function TransformOverlay({ intention, onDone, onSkip }: { intention: string; onDone: () => void; onSkip: () => void }) {
  const reduce = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduce) {
      // Réduction des animations : passer directement au bureau.
      const t = setTimeout(onDone, 200);
      return () => clearTimeout(t);
    }
    if (step >= 5) {
      const t = setTimeout(onDone, 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), 750);
    return () => clearTimeout(t);
  }, [step, reduce, onDone]);

  const labels = ["La capsule se referme", "A · I · M · E", "Les lettres vers les coins", "La grille se construit", "La lumière nacrée", "Le bureau apparaît"];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ivoire" role="status" aria-live="polite">
      <div className="absolute inset-0 overflow-hidden">
        {/* ÉTAPE 1+ : décomposition en contours architecturaux */}
        <div className={`absolute inset-4 transition-all duration-700 ${step >= 0 ? "opacity-100" : "opacity-0"}`}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
            <rect x="4" y="4" width="92" height="92" fill="none" stroke="#0a0a0a" strokeOpacity="0.08" strokeWidth="0.3" />
            <line x1="4" y1="40" x2="96" y2="40" stroke="#0a0a0a" strokeOpacity="0.06" strokeWidth="0.2" />
            <line x1="4" y1="62" x2="96" y2="62" stroke="#0a0a0a" strokeOpacity="0.06" strokeWidth="0.2" />
            <line x1="40" y1="4" x2="40" y2="96" stroke="#0a0a0a" strokeOpacity="0.06" strokeWidth="0.2" />
            <line x1="62" y1="4" x2="62" y2="96" stroke="#0a0a0a" strokeOpacity="0.06" strokeWidth="0.2" />
          </svg>
        </div>

        {/* ÉTAPE 2 : carré A I M E autour du + */}
        <div className={`absolute inset-0 transition-all duration-700 ${step >= 1 ? "opacity-100" : "opacity-0"}`}>
          <div className="absolute left-1/2 top-1/2 grid h-[44vmin] w-[44vmin] -translate-x-1/2 -translate-y-1/2 grid-cols-2 gap-2">
            {[
              { letter: "A", c: "#50BFFF", pos: "top-left" },
              { letter: "I", c: "#61E9C8", pos: "top-right" },
              { letter: "M", c: "#B5A2FF", pos: "bottom-left" },
              { letter: "E", c: "#F68BC9", pos: "bottom-right" },
            ].map((p) => (
              <div
                key={p.letter}
                className={`grid place-items-center rounded-2xl border ${p.pos.includes("top") ? "mt-0" : ""} ${p.pos.includes("left") ? "ml-0" : ""}`}
                style={{ borderColor: `${p.c}55`, color: p.c }}
              >
                <span className="text-4xl font-bold" style={{ color: p.c }}>{p.letter}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ÉTAPE 3 : axes horizontaux/verticaux depuis le point zéro */}
        {step >= 2 && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full animate-prism-fade">
            <line x1="50" y1="0" x2="50" y2="100" stroke="#50BFFF" strokeOpacity="0.35" strokeWidth="0.25" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="#61E9C8" strokeOpacity="0.35" strokeWidth="0.25" />
            {[15, 30, 45, 60, 75, 85].map((p) => (
              <line key={p} x1="0" y1={p} x2="100" y2={p} stroke="#0a0a0a" strokeOpacity="0.05" strokeWidth="0.2" />
            ))}
            {[15, 30, 45, 60, 75, 85].map((p) => (
              <line key={`v${p}`} x1={p} y1="0" x2={p} y2="100" stroke="#0a0a0a" strokeOpacity="0.05" strokeWidth="0.2" />
            ))}
          </svg>
        )}

        {/* ÉTAPE 4 : connexions lumineuses temporaires */}
        {step >= 3 && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full animate-prism-fade">
            {[
              { x1: 15, y1: 15, x2: 85, y2: 85, c: "#50BFFF" },
              { x1: 85, y1: 15, x2: 15, y2: 85, c: "#B5A2FF" },
            ].map((l, i) => (
              <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={l.c} strokeOpacity="0.4" strokeWidth="0.25" strokeDasharray="1 1" />
            ))}
          </svg>
        )}

        {/* ÉTAPE 5 : lumière nacrée depuis le centre */}
        <div
          className={`absolute inset-0 transition-all duration-1000 ${step >= 4 ? "opacity-100" : "opacity-0"}`}
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(251,251,249,0.95) 0%, rgba(251,251,249,0.7) 35%, rgba(251,251,249,0) 70%)",
          }}
        />
      </div>

      {/* Centre : rosace qui tourne + étalé */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        <div className={`h-32 w-32 transition-all duration-700 ${step === 0 ? "opacity-100" : "opacity-0"}`}>
          <Rosace />
        </div>
        <div className="kicker text-gris">{reduce ? "Transformation" : labels[Math.min(step, labels.length - 1)]}</div>
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="fixed bottom-6 right-6 z-10 press rounded-full border border-noir/15 bg-ivoire/90 px-4 py-2 kicker text-gris backdrop-blur-xl transition hover:text-noir"
      >
        <RotateCcw size={13} className="inline" /> Passer
      </button>
    </div>
  );
}

/** Le bureau minimaliste — fenêtres translucides, dock, rosace centrale. */
function Bureau({ state, intention, onReturn, isOwner }: { state: DesktopState; intention: string; onReturn: () => void; isOwner: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const persist = (next: DesktopState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const rename = (id: string) => {
    persist({ ...state, folders: state.folders.map((f) => (f.id === id ? { ...f, name: renameVal.trim() || f.name } : f)) });
    setRenaming(null);
  };

  const add = () => {
    const name = newName.trim();
    if (!name) return;
    const next = { ...state, folders: [...state.folders, { id: `f-${Math.random().toString(36).slice(2, 7)}`, name }] };
    persist(next);
    setAdding(false);
    setNewName("");
  };

  const remove = (id: string) => {
    persist({ ...state, folders: state.folders.filter((f) => f.id !== id) });
  };

  const active = open === "admin" ? { id: "admin", name: "Administration" } : state.folders.find((f) => f.id === open);

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-nacre">
      {/* Barre supérieure discrète */}
      <div className="flex items-center justify-between border-b border-noir/10 bg-ivoire/80 px-5 py-2.5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold tracking-tight">AIME</span>
            <span className="align-top text-[10px]">®</span>
            <span className="text-xs text-gris">Bureau</span>
          </div>
          <span className="kicker text-gris">— {intention || "Bureau vide"}</span>
        </div>
        <button
          type="button"
          onClick={onReturn}
          className="press inline-flex items-center gap-1.5 rounded-full border border-noir/15 px-4 py-1.5 kicker text-noir transition hover:bg-noir/5"
        >
          <RotateCcw size={13} /> Revenir au site
        </button>
      </div>

      {/* Surface du bureau */}
      <div className="relative flex-1 overflow-hidden p-8 md:p-12">
        <div className="mx-auto flex h-full max-w-6xl flex-col">
          <div className="grid flex-1 grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {isOwner && (
              <div className="group/folder relative flex animate-prism-fade flex-col gap-3 rounded-2xl border border-noir/10 bg-ivoire/70 p-5 backdrop-blur-md transition hover:border-architecture/40 hover:bg-ivoire">
                <button
                  type="button"
                  onClick={() => setOpen("admin")}
                  className="text-left"
                  aria-label="Ouvrir Administration"
                >
                  <div className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-noir text-ivoire">
                    <Settings size={20} strokeWidth={1.6} />
                  </div>
                  <p className="text-sm font-medium tracking-tight text-noir">Administration</p>
                  <p className="mt-0.5 text-xs text-gris">Atelier privé · propriétaire</p>
                </button>
              </div>
            )}
            {state.folders.map((f) => (
              <div
                key={f.id}
                className="group/folder relative flex animate-prism-fade flex-col gap-3 rounded-2xl border border-noir/10 bg-ivoire/70 p-5 backdrop-blur-md transition hover:border-architecture/40 hover:bg-ivoire"
              >
                <button
                  type="button"
                  onClick={() => setOpen(f.id)}
                  className="text-left"
                  aria-label={`Ouvrir ${f.name}`}
                >
                  <div className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-nacre text-noir/70">
                    <Plus size={20} className="rotate-45" strokeWidth={1.6} />
                  </div>
                  <p className="text-sm font-medium tracking-tight text-noir">{f.name}</p>
                  <p className="mt-0.5 text-xs text-gris">{state.folders.length} élément·s</p>
                </button>
                <div className="flex items-center gap-1 opacity-0 transition group-hover/folder:opacity-100">
                  <button
                    type="button"
                    onClick={() => {
                      setRenaming(f.id);
                      setRenameVal(f.name);
                    }}
                    className="kicker press rounded-full px-2 py-1 text-gris hover:bg-noir/5 hover:text-noir"
                  >
                    Renommer
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(f.id)}
                    className="kicker press rounded-full px-2 py-1 text-gris hover:bg-noir/5 hover:text-noir"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}

            {/* Ajouter un dossier */}
            <div className="grid place-items-center rounded-2xl border border-dashed border-noir/15">
              {adding ? (
                <div className="flex w-full flex-col items-center gap-2 p-4">
                  <input
                    autoFocus
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") add();
                      if (e.key === "Escape") setAdding(false);
                    }}
                    placeholder="Nom du dossier"
                    className="w-full rounded-lg border border-noir/15 bg-ivoire px-3 py-2 text-sm outline-none"
                  />
                  <div className="flex gap-2">
                    <button type="button" onClick={add} className="press rounded-full bg-noir px-3 py-1.5 kicker text-ivoire">Créer</button>
                    <button type="button" onClick={() => setAdding(false)} className="press rounded-full px-3 py-1.5 kicker text-gris hover:text-noir">Annuler</button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAdding(true)}
                  className="flex flex-col items-center gap-2 p-4 text-gris transition hover:text-noir"
                >
                  <Plus size={22} strokeWidth={1.4} />
                  <span className="kicker">Nouveau dossier</span>
                </button>
              )}
            </div>
          </div>

          {/* Fenêtre ouverte — translucide, agrandissable */}
          {active && (
            <div className="mt-5 animate-prism-fade rounded-2xl border border-noir/10 bg-ivoire/80 p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-nacre">
                    <Plus size={15} className="rotate-45 text-noir/60" strokeWidth={1.6} />
                  </span>
                  <h3 className="text-sm font-semibold tracking-tight">{active.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(null)}
                  aria-label="Fermer la fenêtre"
                  className="grid h-7 w-7 place-items-center rounded-full text-gris hover:bg-noir/5 hover:text-noir"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="mt-4 border-t border-noir/8 pt-4">
                {active.id === "admin" ? (
                  <div>
                    <p className="kicker text-gris">Atelier privé · authentification requise</p>
                    <p className="mt-2 text-sm text-encre">
                      Les dossiers de l'Atelier (Accueil, Navigation, Pages, Créations, Technologies, Artothèque, Métiers, Médias, Messages, Sauvegardes) s'ouvrent dans l'application d'administration existante.
                    </p>
                    <a
                      href="/atelier"
                      className="press mt-4 inline-flex items-center gap-1.5 rounded-full bg-noir px-4 py-2 kicker text-ivoire"
                    >
                      Ouvrir l'Atelier <ArrowUpRight size={14} />
                    </a>
                  </div>
                ) : (
                  <>
                    <p className="kicker text-gris">Contenu local · isolé des données de la vitrine</p>
                    <p className="mt-2 text-sm text-encre">
                      Ce dossier est une représentation personnelle. Aucune modification n'affecte la vitrine publique.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {["Fichier", "Sous-dossier", "Note", "Média"].map((item) => (
                        <span key={item} className="rounded-full border border-noir/10 bg-nacre px-3 py-1 text-xs text-gris">+ {item}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dock dynamique — rosace centrale + dossiers ouverts */}
      <div className="flex items-center justify-center gap-2 border-t border-noir/10 bg-ivoire/80 px-4 py-3 backdrop-blur-xl">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-noir text-ivoire">
          <Rosace spinning={false} />
        </div>
        {state.folders.slice(0, 6).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setOpen(open === f.id ? null : f.id)}
            className={`press grid h-11 w-11 place-items-center rounded-xl border text-xs transition ${
              open === f.id ? "border-architecture bg-architecture/15" : "border-noir/10 bg-ivoire hover:bg-nacre"
            }`}
            title={f.name}
          >
            <Plus size={16} className="rotate-45 text-noir/60" strokeWidth={1.6} />
          </button>
        ))}
        {state.folders.length > 6 && (
          <span className="kicker text-gris">+{state.folders.length - 6}</span>
        )}
      </div>
    </div>
  );
}

/** Le + flottant — point zéro, fixe, respiration lumineuse subtile (§3). */
export function PrismGate() {
  const { pathname } = useLocation();
  const [phase, setPhase] = useState<Phase>("closed");
  const [intention, setIntention] = useState("");
  const [desktop, setDesktop] = useState<DesktopState | null>(null);
  const [hidden, setHidden] = useState(false);
  const raf = useRef<number | null>(null);
  const { user, isPending } = useCurrentUserState();
  // Dossier Administration visible uniquement pour le propriétaire authentifié.
  // Aucune donnée privée n'est exposée : le dossier ne fait que lier à /atelier.
  const isOwner = Boolean(user && !user.isDevFallback && user.primaryEmail && user.primaryEmail.trim().toLowerCase() === OWNER_EMAIL);

  // Ne masque pas l'Atelier, la connexion, ni le bureau lui-même.
  const suppressed =
    phase === "desktop" ||
    pathname?.startsWith("/atelier") === true ||
    pathname?.startsWith("/login") === true;

  useEffect(() => {
    if (suppressed) return;
    // S'éclipse brièvement quand l'utilisateur scrolle sur une zone interactive
    // pour éviter de masquer un contenu important ; revient après.
    const onScroll = () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      setHidden(true);
      raf.current = requestAnimationFrame(() => setHidden(false));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    // Ouverture depuis un bouton « Je veux ce bureau » elsewhere sur la page.
    const openFromEvent = () => setPhase((p) => (p === "closed" ? "capsule" : p));
    window.addEventListener("aime:open-prism", openFromEvent);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("aime:open-prism", openFromEvent);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [suppressed]);

  const start = (v: string) => {
    setIntention(v);
    setDesktop(loadDesktop(v));
    setPhase("transforming");
  };

  const finish = () => setPhase("desktop");

  if (phase === "transforming") {
    return <TransformOverlay intention={intention} onDone={finish} onSkip={finish} />;
  }

  if (phase === "desktop" && desktop) {
    return (
      <Bureau
        state={desktop}
        intention={intention}
        onReturn={() => {
          setPhase("closed");
          setDesktop(null);
        }}
        isOwner={isOwner}
      />
    );
  }

  if (suppressed) return null;

  const open = phase === "capsule";

  return (
    <div
      className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transition-all duration-300 ${
        hidden ? "pointer-events-none translate-y-2 opacity-0" : "opacity-100"
      }`}
    >
      {open ? (
        <Capsule
          onSubmit={start}
          onClose={() => setPhase("closed")}
          onEmpty={() => start("")}
        />
      ) : (
        <button
          type="button"
          onClick={() => setPhase("capsule")}
          aria-label="Ouvrir AIME OS — le + universel"
          className="prism-breathe grid h-14 w-14 place-items-center rounded-full border border-noir/15 bg-ivoire/85 text-noir shadow-[0_20px_50px_-18px_rgba(10,10,10,0.45)] backdrop-blur-xl transition hover:scale-105 active:scale-95"
        >
          <Plus size={26} strokeWidth={2.2} />
        </button>
      )}
      <style>{`
        .prism-breathe {
          animation: prism-breathe 3.6s ease-in-out infinite;
        }
        @keyframes prism-breathe {
          0%, 100% { box-shadow: 0 20px 50px -18px rgba(10,10,10,0.45), 0 0 0 0 rgba(97,233,200,0.0); }
          50% { box-shadow: 0 20px 50px -18px rgba(10,10,10,0.45), 0 0 0 14px rgba(97,233,200,0.0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .prism-breathe { animation: none; }
          .animate-prism-expand, .animate-prism-fade { animation: none !important; }
        }
        .animate-prism-expand { animation: prism-expand 320ms cubic-bezier(0.2,0,0,1) both; }
        @keyframes prism-expand { from { opacity: 0; transform: scale(0.7) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        .animate-prism-fade { animation: prism-fade 500ms ease-out both; }
        @keyframes prism-fade { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
}
