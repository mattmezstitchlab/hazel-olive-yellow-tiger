import { useEffect, useState } from "react";
import { Copy, Save } from "lucide-react";
import { duplicateWeddingTemplate, getMasterWeddingTemplates, saveWeddingTemplate } from "@/lib/wedding/server";
import type { WeddingTemplate } from "@/lib/wedding/types";
import { errorText } from "@/components/aime/media";
import { WeddingFooter, WeddingHeader } from "./brand";

/** Owner-only master Atelier. The server owner middleware remains the security boundary. */
export function WeddingMasterAtelier() {
  const [templates, setTemplates] = useState<WeddingTemplate[]>([]);
  const [selected, setSelected] = useState<WeddingTemplate | null>(null);
  const [draft, setDraft] = useState<Partial<WeddingTemplate>>({});
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setError("");
    try { const next = await getMasterWeddingTemplates(); setTemplates(next); setSelected((current) => current ?? next[0] ?? null); }
    catch (cause) { setError(errorText(cause)); }
  };
  useEffect(() => { void load(); }, []);
  const choose = (template: WeddingTemplate) => { setSelected(template); setDraft(template); setNotice(""); };
  useEffect(() => { if (selected && !draft.slug) setDraft(selected); }, [selected, draft.slug]);
  const save = async () => {
    if (!selected) return;
    setBusy(true); setError("");
    try { const saved = await saveWeddingTemplate({ data: { ...selected, ...draft } }); setTemplates((current) => current.map((item) => item.slug === saved.slug ? saved : item)); setSelected(saved); setDraft(saved); setNotice(`Modèle ${saved.name} enregistré · version ${saved.version}.`); }
    catch (cause) { setError(errorText(cause)); }
    finally { setBusy(false); }
  };
  const duplicate = async () => {
    if (!selected) return;
    setBusy(true); setError("");
    try { const copy = await duplicateWeddingTemplate({ data: selected.slug }); await load(); setNotice(`Copie ${copy.name} créée en brouillon.`); }
    catch (cause) { setError(errorText(cause)); }
    finally { setBusy(false); }
  };
  return <div className="wedding-page"><WeddingHeader /><main className="wedding-demo-main" style={{ paddingTop: 110 }}><div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Niveau 01 · Atelier maître</span><h3>Les collections AIME Wedding</h3><p>Réservé au propriétaire vérifié. Les huit modèles de base restent la référence ; les adaptations sont des brouillons jusqu’à publication.</p></div><button type="button" className="wedding-inline-button" onClick={() => void load()}>Recharger</button></div>{error && <p role="alert" className="wedding-form-error">{error} <a href="/login">Connexion</a></p>}{notice && <p role="status" className="wedding-save-status">{notice}</p>}<div className="wedding-template-picker">{templates.map((template) => <button type="button" key={template.slug} className={`wedding-template-option ${selected?.slug === template.slug ? "active" : ""}`} onClick={() => choose(template)}><img src={template.image} alt="" /><span>{template.name}<br /><small>{template.published ? "Publié" : "Brouillon"} · v{template.version}</small></span></button>)}</div>{selected && <section className="wedding-panel" style={{ marginTop: 22 }}><h4>{selected.name}</h4><div className="wedding-form-grid"><label className="wedding-field">Nom<input value={draft.name ?? ""} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label><label className="wedding-field">Signature<input value={draft.tagline ?? ""} onChange={(event) => setDraft({ ...draft, tagline: event.target.value })} /></label><label className="wedding-field wedding-field-full">Description<textarea value={draft.description ?? ""} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>{(["paper", "ink", "accent", "soft"] as const).map((key) => <label className="wedding-field" key={key}>Palette {key}<input type="color" value={draft.palette?.[key] ?? selected.palette[key]} onChange={(event) => setDraft({ ...draft, palette: { ...selected.palette, ...draft.palette, [key]: event.target.value } })} /></label>)}<label className="wedding-field">Statut<select value={draft.published ? "published" : "draft"} onChange={(event) => setDraft({ ...draft, published: event.target.value === "published" })}><option value="draft">Brouillon</option><option value="published">Publié</option></select></label></div><div style={{ display: "flex", gap: 8, marginTop: 20 }}><button type="button" className="wedding-button wedding-button-small" disabled={busy} onClick={() => void save()}><Save size={13} /> Enregistrer le modèle</button><button type="button" className="wedding-inline-button" disabled={busy} onClick={() => void duplicate()}><Copy size={13} /> Dupliquer en brouillon</button></div></section>}</main><WeddingFooter /></div>;
}
