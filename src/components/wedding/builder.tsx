import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, Check, RotateCcw, Save, Upload } from "lucide-react";
import type { WeddingData, WeddingRole, WeddingTemplate } from "@/lib/wedding/types";
import { WEDDING_TEMPLATES } from "@/lib/wedding/templates";
import { canPublishRole } from "@/lib/wedding/demo";
import { compressImage, errorText } from "@/components/aime/media";
import { WeddingMiniSite } from "./mini-site";

export type BuilderProps = {
  data: WeddingData;
  onChange: (data: WeddingData) => void;
  onSave?: (data: WeddingData) => Promise<void>;
  onPublish?: () => Promise<string | void>;
  templates?: WeddingTemplate[];
  status?: "draft" | "published";
  revision?: number;
  publicUrl?: string;
  role?: WeddingRole;
  demo?: boolean;
  autoSave?: boolean;
  onOpenWorkspace?: () => void;
};

type Tab = "content" | "style" | "sections" | "media" | "publish";
const TABS: { id: Tab; label: string }[] = [
  { id: "content", label: "Contenu" },
  { id: "style", label: "Style" },
  { id: "sections", label: "Sections" },
  { id: "media", label: "Médias" },
  { id: "publish", label: "Publier" },
];

export function WeddingBuilder({ data, onChange, onSave, onPublish, templates = WEDDING_TEMPLATES, status = "draft", revision = 1, publicUrl = "", role = "couple", demo = false, autoSave = false, onOpenWorkspace }: BuilderProps) {
  const [tab, setTab] = useState<Tab>("content");
  const [past, setPast] = useState<WeddingData[]>([]);
  const [future, setFuture] = useState<WeddingData[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const saveRef = useRef(onSave);
  saveRef.current = onSave;
  const editable = role === "couple" || role === "organizer" || role === "admin";
  const canPublish = editable && (demo || canPublishRole(role));

  const commit = (next: WeddingData) => {
    if (!editable) return;
    setPast((items) => [...items.slice(-29), data]);
    setFuture([]);
    onChange(next);
    setDirty(true);
    setMessage("");
    setError("");
  };
  const patchProfile = (patch: Partial<WeddingData["profile"]>) => commit({ ...data, profile: { ...data.profile, ...patch } });
  const undo = () => {
    const previous = past.at(-1);
    if (!previous) return;
    setPast((items) => items.slice(0, -1));
    setFuture((items) => [data, ...items]);
    onChange(previous);
    setDirty(true);
    setMessage("Version précédente restaurée dans l’éditeur.");
  };
  const redo = () => {
    const next = future[0];
    if (!next) return;
    setFuture((items) => items.slice(1));
    setPast((items) => [...items, data]);
    onChange(next);
    setDirty(true);
  };

  const save = async () => {
    if (!onSave) { setMessage(demo ? "Brouillon enregistré dans cette démonstration." : "Enregistrement serveur indisponible."); return; }
    setSaving(true); setError("");
    try { await onSave(data); setDirty(false); setMessage(demo ? "Brouillon sauvegardé localement." : `Brouillon enregistré · version ${revision + 1}`); }
    catch (cause) { setError(errorText(cause)); }
    finally { setSaving(false); }
  };

  useEffect(() => {
    if (!autoSave || !dirty || !saveRef.current || saving) return;
    const timer = window.setTimeout(() => { void save(); }, 1100);
    return () => window.clearTimeout(timer);
  // The data and dirty flag are the autosave contract; saveRef avoids resetting the timer on every render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, dirty, autoSave]);

  const publish = async () => {
    if (!onPublish) { setMessage(demo ? "La publication publique nécessite Mon espace." : "Publication serveur indisponible."); return; }
    setSaving(true); setError("");
    try { const result = await onPublish(); setMessage(result ? `Site publié · ${result}` : demo ? "Version de démonstration publiée localement. Aucun lien public réel n’a été créé." : "Site publié."); setDirty(false); }
    catch (cause) { setError(errorText(cause)); }
    finally { setSaving(false); }
  };
  const onImage = async (file: File | undefined) => {
    if (!file) return;
    setSaving(true); setError("");
    try { patchProfile({ photo: await compressImage(file) }); setMessage("Photographie compressée et ajoutée au brouillon."); }
    catch (cause) { setError(errorText(cause)); }
    finally { setSaving(false); }
  };
  const moveSection = (index: number, direction: number) => {
    const sections = [...data.sections];
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    [sections[index], sections[target]] = [sections[target], sections[index]];
    commit({ ...data, sections: sections.map((section, i) => ({ ...section, order: i + 1 })) });
  };

  return (
    <div className="wedding-builder">
      <div className="wedding-builder-bar"><div><h2>Atelier des mariés</h2><p>{demo ? "Démonstration locale · aucune donnée réelle" : `Brouillon privé · révision ${revision}`} {dirty ? "· modifications non enregistrées" : "· à jour"}</p></div><div className="wedding-builder-actions"><span className="wedding-save-status">{saving ? "Enregistrement…" : message}</span><button type="button" className="wedding-inline-button" disabled={!past.length} onClick={undo} title="Annuler"><RotateCcw size={13} /> Annuler</button><button type="button" className="wedding-inline-button" disabled={!future.length} onClick={redo}>Rétablir</button>{onSave && <button type="button" className="wedding-inline-button" disabled={saving || !editable} onClick={() => void save()}><Save size={13} /> Enregistrer</button>}{onOpenWorkspace && <button type="button" className="wedding-inline-button" onClick={onOpenWorkspace}>Bureau</button>}</div></div>
      <div className="wedding-builder-body">
        <nav className="wedding-builder-nav" aria-label="Sections de l’éditeur">{TABS.map((item) => <button key={item.id} type="button" className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>{item.label}</button>)}<div style={{ padding: 15, color: "#99958c", fontSize: 10, lineHeight: 1.6 }}>{editable ? "Les modifications sont d’abord un brouillon." : "Lecture seule selon votre rôle."}</div></nav>
        <main className="wedding-builder-panel">
          {error && <p role="alert" className="wedding-save-status" style={{ color: "#a34f5c", marginBottom: 15 }}>{error}</p>}
          {tab === "content" && <><div className="wedding-builder-panel-header"><div><span className="wedding-eyebrow">Une seule source de vérité</span><h3>Votre histoire</h3><p>Ces informations sont réutilisées par le site, la papeterie et tous les outils autorisés.</p></div></div><div className="wedding-form-grid"><label className="wedding-field">Prénom<input value={data.profile.first} disabled={!editable} onChange={(e) => patchProfile({ first: e.target.value })} placeholder="Camille" /></label><label className="wedding-field">Prénom<input value={data.profile.second} disabled={!editable} onChange={(e) => patchProfile({ second: e.target.value })} placeholder="Gabriel" /></label><label className="wedding-field">Date<input type="date" value={data.profile.date} disabled={!editable} onChange={(e) => patchProfile({ date: e.target.value })} /></label><label className="wedding-field">Lieu<input value={data.profile.place} disabled={!editable} onChange={(e) => patchProfile({ place: e.target.value })} placeholder="Domaine du Mont Noir" /></label><label className="wedding-field wedding-field-full">Adresse<input value={data.profile.address} disabled={!editable} onChange={(e) => patchProfile({ address: e.target.value })} placeholder="Adresse et ville" /></label><label className="wedding-field wedding-field-full">Notre histoire<textarea value={data.profile.story} disabled={!editable} onChange={(e) => patchProfile({ story: e.target.value })} /></label><label className="wedding-field wedding-field-full">Message d’invitation<textarea value={data.profile.dedication} disabled={!editable} onChange={(e) => patchProfile({ dedication: e.target.value })} /></label><label className="wedding-field wedding-field-full">Menu<textarea value={data.profile.menu} disabled={!editable} onChange={(e) => patchProfile({ menu: e.target.value })} placeholder="Un plat par ligne" /></label></div></>}

          {tab === "style" && <><div className="wedding-builder-panel-header"><div><span className="wedding-eyebrow">Huit collections · zéro perte de données</span><h3>La direction artistique</h3><p>Choisissez une collection et un accent. Le contenu reste exactement le même.</p></div></div><div className="wedding-template-picker">{templates.map((template) => <button key={template.slug} type="button" className={`wedding-template-option ${data.template === template.slug ? "active" : ""}`} disabled={!editable} onClick={() => commit({ ...data, template: template.slug })}><img src={template.image} alt="" /><span>{template.name}<br /><small>{template.tagline}</small></span></button>)}</div><div className="wedding-panel" style={{ marginTop: 22 }}><h4>Couleur d’accent personnalisée</h4><div className="wedding-form-grid"><label className="wedding-field">Accent<input type="color" value={data.accent || templates.find((template) => template.slug === data.template)?.palette.accent || "#8b9278"} disabled={!editable} onChange={(e) => commit({ ...data, accent: e.target.value })} /></label><div><p className="wedding-history-note">La palette de la collection demeure la référence pour le papier, l’encre et les aplats.</p><button type="button" className="wedding-inline-button" disabled={!editable || !data.accent} onClick={() => commit({ ...data, accent: undefined })}>Revenir à la palette du modèle</button></div></div></div></>}

          {tab === "sections" && <><div className="wedding-builder-panel-header"><div><span className="wedding-eyebrow">Composition éditoriale</span><h3>Sections du site</h3><p>Masquez, réordonnez ou ajoutez une section sans modifier les données liées.</p></div></div><div className="wedding-panel">{data.sections.map((section, index) => <div className="wedding-section-order-row" key={section.id}><input type="checkbox" aria-label={`Afficher ${section.title}`} checked={section.visible} disabled={!editable} onChange={(e) => commit({ ...data, sections: data.sections.map((item) => item.id === section.id ? { ...item, visible: e.target.checked } : item) })} /><strong>{section.title}</strong><button type="button" className="wedding-inline-button" aria-label={`Monter ${section.title}`} disabled={!editable || index === 0} onClick={() => moveSection(index, -1)}><ArrowUp size={13} /></button><button type="button" className="wedding-inline-button" aria-label={`Descendre ${section.title}`} disabled={!editable || index === data.sections.length - 1} onClick={() => moveSection(index, 1)}><ArrowDown size={13} /></button></div>)}{editable && <button type="button" className="wedding-inline-button" style={{ marginTop: 15 }} onClick={() => commit({ ...data, sections: [...data.sections, { id: `section-${Date.now()}`, title: "Nouvelle section", visible: true, order: data.sections.length + 1 }] })}>Ajouter une section</button>}</div></>}

          {tab === "media" && <><div className="wedding-builder-panel-header"><div><span className="wedding-eyebrow">Photographie de couverture</span><h3>Votre image</h3><p>Le fichier est compressé dans le navigateur avant d’être enregistré avec le brouillon.</p></div></div><div className="wedding-panel"><div style={{ display: "grid", gridTemplateColumns: "minmax(150px, 260px) 1fr", gap: 22, alignItems: "center" }}><img src={data.profile.photo || templates.find((template) => template.slug === data.template)?.image} alt="Aperçu de la photographie" style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover" }} /><div><label className="wedding-field">URL de l’image<input value={data.profile.photo} disabled={!editable} onChange={(e) => patchProfile({ photo: e.target.value })} placeholder="https://… ou importer un fichier" /></label><label className="wedding-button wedding-button-secondary wedding-button-small" style={{ marginTop: 13, width: "fit-content", cursor: editable ? "pointer" : "not-allowed", opacity: editable ? 1 : .5 }}><Upload size={14} /> Importer une photographie<input type="file" accept="image/*" disabled={!editable || saving} style={{ display: "none" }} onChange={(e) => void onImage(e.target.files?.[0])} /></label><p className="wedding-history-note" style={{ marginTop: 13 }}>Formats image courants · compression automatique · aucune image privée exposée dans la démo.</p></div></div></div></>}

          {tab === "publish" && <><div className="wedding-builder-panel-header"><div><span className="wedding-eyebrow">Publication contrôlée</span><h3>{status === "published" ? "Votre site est publié" : "Votre site est un brouillon"}</h3><p>{demo ? "Cette démonstration ne crée aucun lien public et n’envoie aucun e-mail." : "La publication rend uniquement le recto public. Le verso et les données privées restent protégés."}</p></div></div><div className="wedding-panel"><div className="wedding-metric-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}><div className="wedding-metric"><span>Révision</span><strong>{revision}</strong></div><div className="wedding-metric"><span>Statut</span><strong style={{ fontSize: 23 }}>{status === "published" ? "Publié" : "Brouillon"}</strong></div><div className="wedding-metric"><span>Accès</span><strong style={{ fontSize: 23 }}>{demo ? "Local" : "Serveur"}</strong></div></div>{publicUrl && <p className="wedding-history-note">Lien public : <a href={publicUrl}>{publicUrl}</a></p>}<div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 20 }}>{onSave && <button type="button" className="wedding-button wedding-button-secondary" disabled={saving || !editable} onClick={() => void save()}><Save size={14} /> Enregistrer le brouillon</button>}{onPublish && canPublish && <button type="button" className="wedding-button" disabled={saving || !editable} onClick={() => void publish()}>{status === "published" ? "Republier le site" : "Publier le site"} <ArrowUpRight size={14} /></button>}{demo && <span className="wedding-role-badge"><Check size={13} /> Démo isolée</span>}</div></div><div className="wedding-builder-preview"><WeddingMiniSite data={data} variant="compact" /></div></>}
        </main>
      </div>
    </div>
  );
}
