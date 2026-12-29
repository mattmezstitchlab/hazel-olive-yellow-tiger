import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Clock3, History, RotateCcw, Save } from "lucide-react";
import {
  canEditRole,
  cloneWedding,
  createDemoWedding,
  scopeWeddingData,
  weddingBudget,
  weddingCounts,
} from "@/lib/wedding/demo";
import { WEDDING_TEMPLATES } from "@/lib/wedding/templates";
import type { WeddingData, WeddingRole, WeddingSummary, WeddingWorkspace as WeddingWorkspaceModel } from "@/lib/wedding/types";
import {
  acceptWeddingInvitation,
  createWedding,
  getWeddingVersions,
  getWeddingWorkspace,
  inviteWeddingGuest,
  inviteWeddingMember,
  listMyWeddings,
  listWeddingMembers,
  publishWedding,
  restoreWeddingVersion,
  revokeWeddingInvitation,
  revokeWeddingMember,
  updateWedding,
} from "@/lib/wedding/server";
import { errorText } from "@/components/aime/media";
import { Rosace, WeddingLogo } from "./brand";
import { WeddingBuilder } from "./builder";
import { WeddingMiniSite } from "./mini-site";
import { WeddingWorkspace, type WorkspaceMember } from "./workspace";

type View = "recto" | "verso" | "builder" | "history";
const ROLES: WeddingRole[] = ["couple", "organizer", "witness", "vendor", "guest"];

function scopedDemo(data: WeddingData, role: WeddingRole): WeddingData {
  if (role !== "guest") return scopeWeddingData(data, role, role === "vendor" ? "traiteur" : null);
  // The local guest preview is the personal invitation, not a private workspace.
  const scoped = scopeWeddingData(data, role);
  scoped.guests = data.guests.filter((guest) => guest.id === "reserve").map((guest) => ({ ...guest, email: "" }));
  return scoped;
}

function PrismeTransition({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onDone, reduced ? 0 : 1500);
    return () => window.clearTimeout(timer);
  }, [onDone]);
  return (
    <div className="wedding-prisme-overlay" role="dialog" aria-modal="true" aria-label="Transformation PRISME">
      <div className="wedding-prisme-grid" />
      <div className="wedding-prisme-letters" aria-hidden="true">{["A", "I", "M", "E"].map((letter) => <span className="wedding-prisme-letter" key={letter}>{letter}</span>)}</div>
      <div className="wedding-prisme-center"><Rosace size={150} /><h2>Recto devient verso.</h2><p>Une même histoire · un espace protégé</p></div>
      <button type="button" className="wedding-inline-button wedding-prisme-skip" onClick={onDone}>Passer la transition</button>
    </div>
  );
}

function DemoTopbar({ role, setRole, template, setTemplate, view, setView }: {
  role: WeddingRole; setRole: (role: WeddingRole) => void; template: string; setTemplate: (template: string) => void;
  view: View; setView: (view: View) => void;
}) {
  return (
    <div className="wedding-demo-topbar"><div className="wedding-demo-topbar-inner"><WeddingLogo /><span className="wedding-demo-label">Mariage témoin · données fictives</span><div className="wedding-demo-controls"><select className="wedding-select" aria-label="Collection de démonstration" value={template} onChange={(event) => setTemplate(event.target.value)}>{WEDDING_TEMPLATES.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select><select className="wedding-select" aria-label="Rôle de démonstration" value={role} onChange={(event) => setRole(event.target.value as WeddingRole)}>{ROLES.map((item) => <option key={item} value={item}>{item === "couple" ? "Mariés" : item === "organizer" ? "Organisateur" : item === "witness" ? "Témoin" : item === "vendor" ? "Prestataire" : "Invité"}</option>)}</select><div className="wedding-view-tabs">{(["recto", "verso", "builder"] as View[]).map((item) => <button type="button" key={item} className={`wedding-view-tab ${view === item ? "active" : ""}`} onClick={() => setView(item)}>{item === "recto" ? "Recto" : item === "verso" ? "Verso" : "Atelier"}</button>)}</div><a className="wedding-inline-button" href="/mon-espace">Mon espace</a></div></div></div>
  );
}

export function WeddingDemo({ initialRole = "couple", initialTemplate = "eternite", initialView = "recto" }: { initialRole?: WeddingRole; initialTemplate?: string; initialView?: View }) {
  const [master, setMaster] = useState<WeddingData>(() => ({ ...createDemoWedding(), template: WEDDING_TEMPLATES.some((item) => item.slug === initialTemplate) ? initialTemplate : "eternite" }));
  const [role, setRole] = useState<WeddingRole>(ROLES.includes(initialRole) ? initialRole : "couple");
  const [view, setView] = useState<View>(initialView);
  const [prisme, setPrisme] = useState(false);
  const [localStatus, setLocalStatus] = useState<"draft" | "published">("draft");
  const data = useMemo(() => scopedDemo(master, role), [master, role]);
  const counts = weddingCounts(master);
  const budget = weddingBudget(master);
  const closePrisme = useCallback(() => setPrisme(false), []);
  const change = (next: WeddingData) => { if (canEditRole(role) || role === "admin") setMaster(next); };
  const respond = async () => {
    setMaster((current) => ({ ...current, guests: current.guests.map((guest) => guest.id === "reserve" ? { ...guest, status: "confirmed", confirmed: guest.count, declined: 0 } : guest) }));
  };
  const save = async () => { setMaster(cloneWedding(data)); };
  const publish = async () => { setLocalStatus("published"); return "démo locale · aucun lien public créé"; };
  const transition = () => { setPrisme(true); setView("verso"); };
  return (
    <div className="wedding-demo-shell">
      <DemoTopbar role={role} setRole={setRole} template={data.template} setTemplate={(template) => setMaster((current) => ({ ...current, template }))} view={view} setView={setView} />
      <p className="wedding-demo-notice"><strong>Démonstration isolée.</strong> Camille & Gabriel sont fictifs. Les modifications et le RSVP restent locaux ; aucun e-mail ou lien public n’est créé.</p>
      <main className="wedding-demo-main">
        {view === "recto" && <><div className="wedding-demo-recto"><WeddingMiniSite data={data} onRsvp={respond} rsvpGuestName="Votre foyer · démo" rsvpSuccessMessage="Réponse simulée dans la démonstration, sans enregistrement serveur." /></div><div className="wedding-demo-side-effects"><div className="wedding-effect-card"><span>Présences</span><strong>{counts.confirmed} / {counts.invited}</strong><p>Une réponse locale modifie les compteurs de la démo.</p></div><div className="wedding-effect-card"><span>Prévision</span><strong>{budget.forecast.toLocaleString("fr-FR")} €</strong><p>Hypothèse fictive : prestataires + 85 € par présence.</p></div><div className="wedding-effect-card"><span>Collection</span><strong>{WEDDING_TEMPLATES.find((item) => item.slug === data.template)?.name}</strong><p>Le contenu reste le même lorsque le style change.</p></div><div className="wedding-effect-card"><span>PRISME</span><strong>Recto ↔ verso</strong><p>Ouvrez le bureau pour découvrir les dossiers liés.</p></div></div><button type="button" className="wedding-button" style={{ marginTop: 22 }} onClick={transition}>Ouvrir le verso avec PRISME <ArrowRight size={15} /></button></>}
        {view === "verso" && <WeddingWorkspace data={data} onChange={change} role={role} demo onOpenBuilder={() => setView("builder")} />}
        {view === "builder" && <WeddingBuilder data={data} onChange={change} role={role} demo status={localStatus} onSave={save} onPublish={publish} onOpenWorkspace={() => setView("verso")} />}
      </main>
      {prisme && <PrismeTransition onDone={closePrisme} />}
    </div>
  );
}

function HistoryPanel({ workspace, versions, onRestore, onClose }: { workspace: WeddingWorkspaceModel; versions: { id: number; revision: number; created_by: string; created_at: string }[]; onRestore: (revision: number) => Promise<void>; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <section className="wedding-panel"><div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Historique protégé</span><h3>Les versions du mariage</h3><p>Chaque enregistrement crée une révision. Restaurer une version crée une nouvelle révision, sans effacer l’historique.</p></div><button type="button" className="wedding-inline-button" onClick={onClose}>Fermer</button></div>{error && <p role="alert" className="wedding-form-error">{error}</p>}{versions.length === 0 ? <p className="wedding-history-note">Aucune version disponible.</p> : versions.map((version) => <div className="wedding-data-row" key={version.id} style={{ gridTemplateColumns: "1fr 1fr auto" }}><strong>Révision {version.revision}</strong><span>{new Date(version.created_at).toLocaleString("fr-FR")}</span><button type="button" className="wedding-inline-button" disabled={busy || !canEditRole(workspace.role)} onClick={() => { setBusy(true); setError(""); void onRestore(version.revision).catch((cause) => setError(errorText(cause))).finally(() => setBusy(false)); }}><RotateCcw size={12} /> Restaurer</button></div>)}</section>;
}

export function WeddingPrivateStudio({ weddingId, autoCreate = false }: { weddingId?: string; autoCreate?: boolean }) {
  const [items, setItems] = useState<WeddingSummary[]>([]);
  const [workspace, setWorkspace] = useState<WeddingWorkspaceModel | null>(null);
  const [data, setData] = useState<WeddingData | null>(null);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [versions, setVersions] = useState<{ id: number; revision: number; created_by: string; created_at: string }[]>([]);
  const [view, setView] = useState<View>(autoCreate ? "builder" : "verso");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [publicUrl, setPublicUrl] = useState("");

  const apply = useCallback((next: WeddingWorkspaceModel) => {
    setWorkspace(next); setData(next.data); setPublicUrl(next.status === "published" && next.slug ? `/mariage/${next.slug}` : "");
  }, []);
  const refreshMembers = useCallback(async (id: string) => {
    try { setMembers(await listWeddingMembers({ data: id })); } catch { setMembers([]); }
  }, []);
  const refreshVersions = useCallback(async (id: string) => {
    try { setVersions(await getWeddingVersions({ data: id })); } catch { setVersions([]); }
  }, []);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const list = await listMyWeddings(); setItems(list);
      let id = weddingId ?? list[0]?.id;
      if (!id && autoCreate) {
        const created = await createWedding({ data: { template: "eternite" } }); apply(created); id = created.id;
        setItems(await listMyWeddings());
      } else if (id) {
        apply(await getWeddingWorkspace({ data: id }));
      }
      if (id) { await Promise.all([refreshMembers(id), refreshVersions(id)]); }
    } catch (cause) { setError(errorText(cause)); }
    finally { setLoading(false); }
  }, [autoCreate, apply, refreshMembers, refreshVersions, weddingId]);
  useEffect(() => { void load(); }, [load]);

  const create = async () => {
    setBusy(true); setError("");
    try { const created = await createWedding({ data: { template: "eternite" } }); apply(created); setItems(await listMyWeddings()); await Promise.all([refreshMembers(created.id), refreshVersions(created.id)]); setNotice("Votre premier brouillon a été créé sur le serveur."); }
    catch (cause) { setError(errorText(cause)); }
    finally { setBusy(false); }
  };
  const persist = async (): Promise<WeddingWorkspaceModel> => {
    if (!workspace || !data) throw new Error("Aucun brouillon ouvert.");
    const saved = await updateWedding({ data: { id: workspace.id, revision: workspace.revision, data } });
    apply(saved); await Promise.all([refreshMembers(saved.id), refreshVersions(saved.id)]); return saved;
  };
  const save = async () => { setBusy(true); setError(""); try { await persist(); setNotice("Brouillon enregistré et historique mis à jour."); } catch (cause) { setError(errorText(cause)); throw cause; } finally { setBusy(false); } };
  const publish = async () => {
    setBusy(true); setError("");
    try { const saved = await persist(); const result = await publishWedding({ data: saved.id }); const refreshed = await getWeddingWorkspace({ data: saved.id }); apply(refreshed); setPublicUrl(result.url); setNotice("Site publié. Le recto est public ; le verso reste privé."); return result.url; }
    catch (cause) { setError(errorText(cause)); throw cause; }
    finally { setBusy(false); }
  };
  const inviteGuest = async (guestId: string, email: string) => { if (!workspace) throw new Error("Aucun mariage ouvert."); const result = await inviteWeddingGuest({ data: { weddingId: workspace.id, guestId, email } }); const refreshed = await getWeddingWorkspace({ data: workspace.id }); apply(refreshed); await refreshVersions(refreshed.id); return result.url; };
  const inviteMember = async (email: string, role: WeddingRole) => { if (!workspace) throw new Error("Aucun mariage ouvert."); const result = await inviteWeddingMember({ data: { weddingId: workspace.id, email, role } }); await refreshMembers(workspace.id); return result.url; };
  const revoke = async (userId: string) => { if (!workspace) return; await revokeWeddingMember({ data: { weddingId: workspace.id, userId } }); await refreshMembers(workspace.id); };
  const revokeGuest = async (_guestId: string, email: string) => { if (!workspace) return; await revokeWeddingInvitation({ data: { weddingId: workspace.id, guestId: _guestId, email } }); const refreshed = await getWeddingWorkspace({ data: workspace.id }); apply(refreshed); await refreshVersions(refreshed.id); };
  const restore = async (revision: number) => { if (!workspace) return; const restored = await restoreWeddingVersion({ data: { weddingId: workspace.id, revision } }); apply(restored); await Promise.all([refreshMembers(restored.id), refreshVersions(restored.id)]); setNotice(`Version ${revision} restaurée en révision ${restored.revision}.`); };
  const selectWedding = async (id: string) => { setLoading(true); setError(""); try { const next = await getWeddingWorkspace({ data: id }); apply(next); await Promise.all([refreshMembers(id), refreshVersions(id)]); setView("verso"); } catch (cause) { setError(errorText(cause)); } finally { setLoading(false); } };

  return <div className="wedding-demo-shell"><div className="wedding-demo-topbar"><div className="wedding-demo-topbar-inner"><WeddingLogo /><span className="wedding-demo-label">Espace privé · autorisations vérifiées côté serveur</span><div className="wedding-demo-controls">{items.length > 1 && <select className="wedding-select" aria-label="Choisir un mariage" value={workspace?.id ?? ""} onChange={(event) => void selectWedding(event.target.value)}>{items.map((item) => <option key={item.id} value={item.id}>{item.first} & {item.second} · {item.role}</option>)}</select>}{workspace && <div className="wedding-view-tabs">{(["recto", "verso", "builder", "history"] as View[]).map((item) => <button type="button" key={item} className={`wedding-view-tab ${view === item ? "active" : ""}`} onClick={() => setView(item)}>{item === "recto" ? "Recto" : item === "verso" ? "Verso" : item === "builder" ? "Atelier" : "Historique"}</button>)}</div>}<a className="wedding-inline-button" href="/demo">Démo</a></div></div></div><main className="wedding-demo-main">{notice && <p role="status" className="wedding-save-status" style={{ marginBottom: 15 }}>{notice}</p>}{error && <p role="alert" className="wedding-form-error" style={{ marginBottom: 15 }}>{error} <a href="/login">Connexion</a></p>}{loading ? <div className="wedding-panel"><p><Clock3 size={15} /> Vérification de l’espace…</p></div> : !workspace || !data ? <div className="wedding-panel"><span className="wedding-eyebrow">Votre espace</span><h2>Commencez un mariage.</h2><p className="wedding-history-note">Un brouillon privé sera créé avec votre compte vérifié. Aucun contenu public ne sera publié automatiquement.</p><button type="button" className="wedding-button" disabled={busy} onClick={() => void create()}><Save size={14} /> Créer un brouillon</button></div> : <>{view === "recto" && <div className="wedding-demo-recto"><WeddingMiniSite data={data} /></div>}{view === "verso" && <WeddingWorkspace data={data} onChange={setData} role={workspace.role} members={members} onOpenBuilder={canEditRole(workspace.role) ? () => setView("builder") : undefined} onInviteGuest={canEditRole(workspace.role) ? inviteGuest : undefined} onInviteMember={canEditRole(workspace.role) ? inviteMember : undefined} onRevokeMember={canEditRole(workspace.role) ? revoke : undefined} onRevokeGuest={canEditRole(workspace.role) ? revokeGuest : undefined} />}{view === "builder" && <WeddingBuilder data={data} onChange={setData} role={workspace.role} status={workspace.status} revision={workspace.revision} publicUrl={publicUrl} onSave={save} onPublish={publish} onOpenWorkspace={() => setView("verso")} />}{view === "history" && <HistoryPanel workspace={workspace} versions={versions} onRestore={restore} onClose={() => setView("verso")} />}{publicUrl && <p className="wedding-history-note" style={{ marginTop: 15 }}>Lien public : <a href={publicUrl}>{publicUrl}</a></p>}</>}</main></div>;
}

export function AcceptInvitation({ token, onAccepted }: { token: string; onAccepted: (weddingId: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <div className="wedding-panel"><h3>Rejoindre cet espace</h3><p className="wedding-history-note">Cette invitation est personnelle. La connexion vérifie l’adresse e-mail avant d’accorder l’accès.</p><button type="button" className="wedding-button" disabled={busy} onClick={() => { setBusy(true); setError(""); void acceptWeddingInvitation({ data: token }).then((result) => onAccepted(result.weddingId)).catch((cause) => setError(errorText(cause))).finally(() => setBusy(false)); }}>{busy ? "Vérification…" : "Accepter l’invitation"} <ArrowRight size={14} /></button>{error && <p role="alert" className="wedding-form-error">{error}</p>}</div>;
}

export function BackLink() { return <a href="/" className="wedding-inline-button"><ArrowLeft size={13} /> Retour à AIME Wedding</a>; }
export function HistoryIcon() { return <History size={14} />; }
