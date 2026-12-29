import { useMemo, useState } from "react";
import {
  ArrowUpRight, Briefcase, CalendarDays, Clock, FileText, Heart,
  LayoutGrid, Plus, Printer, Settings, Stamp, Users, Wallet,
} from "lucide-react";
import type { WeddingData, WeddingRole, WeddingTemplate } from "@/lib/wedding/types";
import { WEDDING_ROLES } from "@/lib/wedding/types";
import {
  canEditRole, daysUntil, formatDateFr, formatEuro, seatingPlan,
  sortedEvents, weddingBudget, weddingCounts,
} from "@/lib/wedding/demo";
import { WEDDING_TEMPLATES } from "@/lib/wedding/templates";
import { Rosace } from "./brand";

export type WorkspaceMember = { userId: string; email: string; role: WeddingRole; status: string; current?: boolean };

type Props = {
  data: WeddingData;
  onChange: (data: WeddingData) => void;
  role: WeddingRole;
  onOpenBuilder?: () => void;
  onInviteGuest?: (guestId: string, email: string) => Promise<string>;
  onInviteMember?: (email: string, role: WeddingRole) => Promise<string>;
  onRevokeMember?: (userId: string) => Promise<void>;
  onRevokeGuest?: (guestId: string, email: string) => Promise<void>;
  members?: WorkspaceMember[];
  demo?: boolean;
};

type Folder = "invites" | "budget" | "vendors" | "documents" | "planning" | "placement" | "papeterie" | "souvenirs" | "day" | "atelier";

const FOLDERS: { id: Folder; label: string; icon: typeof Users }[] = [
  { id: "invites", label: "Invités", icon: Users },
  { id: "budget", label: "Budget", icon: Wallet },
  { id: "vendors", label: "Prestataires", icon: Briefcase },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "planning", label: "Planning", icon: CalendarDays },
  { id: "placement", label: "Placement", icon: LayoutGrid },
  { id: "papeterie", label: "Papeterie", icon: Stamp },
  { id: "souvenirs", label: "Souvenirs", icon: Heart },
  { id: "day", label: "Cadran Jour J", icon: Clock },
  { id: "atelier", label: "Atelier", icon: Settings },
];

function PaperPreview({ data, kind }: { data: WeddingData; kind: string }) {
  const profile = data.profile;
  const title = `${profile.first} & ${profile.second}`;
  if (kind === "menu") return <div className="wedding-paper-preview"><span className="wedding-eyebrow">{title}</span><h3>À notre table</h3><div className="wedding-paper-rule" />{profile.menu.split("\n").filter(Boolean).map((dish) => <p key={dish}>{dish}</p>)}<p>{formatDateFr(profile.date)} · {profile.place}</p></div>;
  if (kind === "place") return <div className="wedding-paper-preview"><span className="wedding-eyebrow">À la table de {title}</span><h3>Votre place</h3><div className="wedding-paper-rule" /><p>Table 1 · {profile.place}</p><p>{formatDateFr(profile.date)}</p></div>;
  if (kind === "tables") return <div className="wedding-paper-preview"><span className="wedding-eyebrow">Plan de table</span><h3>À votre place</h3><div className="wedding-paper-rule" />{seatingPlan(data).map((table) => <p key={table.number}><strong>Table {table.number}</strong><br />{table.seats.join(" · ") || "Places à composer"}</p>)}</div>;
  if (kind === "programme") return <div className="wedding-paper-preview"><span className="wedding-eyebrow">{title}</span><h3>Le programme</h3><div className="wedding-paper-rule" />{sortedEvents(data).filter((event) => event.lane !== "Coulisses").map((event) => <p key={event.id}><strong>{event.time}</strong> · {event.title}<br />{event.place}</p>)}</div>;
  return <div className="wedding-paper-preview"><Rosace size={54} /><span className="wedding-eyebrow">Nous nous marions</span><h3>{title}</h3><div className="wedding-paper-rule" /><p>{profile.dedication}</p><p>{formatDateFr(profile.date)}<br />{profile.place}</p></div>;
}

function DayDial({ data }: { data: WeddingData }) {
  const events = sortedEvents(data).filter((event) => event.lane !== "Coulisses");
  const minutes = (time: string) => { const [hours, mins] = time.split(":").map(Number); return hours * 60 + mins; };
  const start = 9 * 60;
  const end = 25 * 60;
  const point = (time: string, radius: number) => {
    const angle = ((minutes(time) - start) / (end - start)) * Math.PI * 2 - Math.PI / 2;
    return { x: 150 + Math.cos(angle) * radius, y: 150 + Math.sin(angle) * radius };
  };
  return (
    <div className="wedding-day-dial">
      <svg viewBox="0 0 300 300" role="img" aria-label="Cadran radial du Jour J">
        <circle cx="150" cy="150" r="125" fill="none" stroke="currentColor" strokeOpacity=".15" />
        <circle cx="150" cy="150" r="91" fill="none" stroke="currentColor" strokeOpacity=".12" strokeDasharray="2 5" />
        {Array.from({ length: 24 }, (_, index) => {
          const angle = (index / 24) * Math.PI * 2;
          const x1 = 150 + Math.cos(angle) * 132; const y1 = 150 + Math.sin(angle) * 132;
          const x2 = 150 + Math.cos(angle) * 141; const y2 = 150 + Math.sin(angle) * 141;
          return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity=".35" />;
        })}
        {events.map((event, index) => { const p = point(event.time, 108); return <g key={event.id}><circle cx={p.x} cy={p.y} r={index === 2 ? 8 : 5} fill={index === 2 ? "#61E9C8" : "#8b9278"} /><text x={p.x} y={p.y - 12} textAnchor="middle" fontSize="9" fill="currentColor">{event.time}</text></g>; })}
        <text x="150" y="145" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontStyle="italic" fontSize="27" fill="currentColor">{data.profile.first} & {data.profile.second}</text>
        <text x="150" y="169" textAnchor="middle" fontSize="10" letterSpacing="2" fill="currentColor">{formatDateFr(data.profile.date, true).toUpperCase()}</text>
      </svg>
      <div className="wedding-day-events">{events.map((event) => <div className="wedding-day-event" key={event.id}><time>{event.time}</time><span>{event.title}</span><span style={{ marginLeft: "auto", color: "#99958c" }}>{event.place}</span></div>)}<p className="wedding-history-note">Le cadran lit le même programme que le recto public. {daysUntil(data.profile.date)} jours avant le Jour J.</p></div>
    </div>
  );
}

export function WeddingWorkspace({ data, onChange, role, onOpenBuilder, onInviteGuest, onInviteMember, onRevokeMember, onRevokeGuest, members = [], demo = false }: Props) {
  const [folder, setFolder] = useState<Folder>("invites");
  const [preview, setPreview] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [guestEmail, setGuestEmail] = useState<Record<string, string>>({});
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState<WeddingRole>("witness");
  const editable = canEditRole(role);
  const counts = weddingCounts(data);
  const budget = weddingBudget(data);
  const tables = useMemo(() => seatingPlan(data), [data]);
  const roleLabel = WEDDING_ROLES.find((item) => item.id === role)?.label ?? role;
  const update = (next: WeddingData) => { if (editable) onChange(next); };
  const run = async (action: () => Promise<string | void>, success: string) => {
    setBusy(true); setNotice("");
    try { const result = await action(); if (result) setNotice(result); else setNotice(success); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Action impossible."); }
    finally { setBusy(false); }
  };
  const visibleFolders = role === "vendor" ? FOLDERS.filter((item) => ["vendors", "planning", "documents", "day"].includes(item.id)) : role === "witness" ? FOLDERS.filter((item) => ["planning", "placement", "papeterie", "day"].includes(item.id)) : FOLDERS;
  const activeFolder = visibleFolders.some((item) => item.id === folder) ? folder : visibleFolders[0].id;

  const inviteGuest = (guestId: string) => {
    const email = guestEmail[guestId]?.trim();
    if (!email) { setNotice("Saisissez une adresse e-mail pour créer une invitation personnelle."); return; }
    if (!onInviteGuest) { setNotice(demo ? "Dans cette démo, les invitations réelles sont disponibles depuis Mon espace." : "Invitation indisponible."); return; }
    void run(() => onInviteGuest(guestId, email), "Invitation personnelle créée.");
  };

  return (
    <div className="wedding-workspace">
      <div className="wedding-workspace-bar"><div className="wedding-workspace-title"><Rosace size={31} /><div><h2>Bureau privé · {data.profile.first} & {data.profile.second}</h2><p>{demo ? "Démonstration isolée · modifications locales" : "Espace synchronisé · données protégées"}</p></div></div><div style={{ display: "flex", gap: 8, alignItems: "center" }}><span className="wedding-role-badge">● {roleLabel}</span>{onOpenBuilder && editable && <button type="button" className="wedding-inline-button" onClick={onOpenBuilder}>Ouvrir l’Atelier</button>}</div></div>
      <div className="wedding-workspace-body">
        <aside className="wedding-workspace-sidebar"><p className="wedding-workspace-sidebar-label">Dossiers intelligents</p>{visibleFolders.map((item) => { const Icon = item.icon; return <button key={item.id} type="button" className={`wedding-folder-button ${activeFolder === item.id ? "active" : ""}`} onClick={() => { setFolder(item.id); setPreview(null); }}><span className="wedding-folder-icon"><Icon size={14} strokeWidth={1.6} /></span>{item.label}</button>; })}</aside>
        <main className="wedding-workspace-content">
          {notice && <p role="status" className="wedding-save-status" style={{ marginBottom: 15 }}>{notice}</p>}
          {activeFolder === "invites" && <>
            <div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Dossier intelligent</span><h3>Les invités</h3><p>Les réponses alimentent les présences, les repas, le budget prévisionnel et le plan de table.</p></div><button type="button" className="wedding-inline-button" disabled={!editable} onClick={() => update({ ...data, guests: [...data.guests, { id: `guest-${Date.now()}`, name: "Nouvel invité", email: "", count: 1, confirmed: 0, declined: 0, meal: "Menu jardin", table: 1, status: "pending", notes: "" }] })}><Plus size={13} /> Ajouter</button></div>
            <div className="wedding-metric-grid"><div className="wedding-metric"><span>Invités</span><strong>{counts.invited}</strong></div><div className="wedding-metric"><span>Confirmés</span><strong>{counts.confirmed}</strong></div><div className="wedding-metric"><span>En attente</span><strong>{counts.pending}</strong></div><div className="wedding-metric"><span>Absents</span><strong>{counts.declined}</strong></div></div>
            <div className="wedding-panel"><h4>Foyers et réponses</h4>{data.guests.map((guest) => <div className="wedding-data-row" key={guest.id}><strong>{guest.name}</strong><input aria-label={`Nombre de places pour ${guest.name}`} type="number" min={1} max={100} value={guest.count} disabled={!editable} onChange={(event) => update({ ...data, guests: data.guests.map((item) => item.id === guest.id ? { ...item, count: Number(event.target.value) } : item) })} /><span>{guest.confirmed} confirmé·s</span><span>{guest.declined} absent·e·s</span><input aria-label={`Table pour ${guest.name}`} type="number" min={1} max={100} value={guest.table} disabled={!editable} onChange={(event) => update({ ...data, guests: data.guests.map((item) => item.id === guest.id ? { ...item, table: Number(event.target.value) } : item) })} /></div>)}
              {editable && <div style={{ display: "grid", gap: 8, marginTop: 20 }}><p className="wedding-history-note">Créer un lien personnel pour un foyer</p>{data.guests.map((guest) => <div key={guest.id} style={{ display: "flex", gap: 7 }}><input className="wedding-select" style={{ flex: 1, borderRadius: 6 }} placeholder={`E-mail · ${guest.name}`} value={guestEmail[guest.id] ?? guest.email} onChange={(event) => setGuestEmail({ ...guestEmail, [guest.id]: event.target.value })} /><button type="button" className="wedding-inline-button" disabled={busy} onClick={() => inviteGuest(guest.id)}>Inviter</button>{onRevokeGuest && guest.email && <button type="button" className="wedding-inline-button" disabled={busy} onClick={() => void run(() => onRevokeGuest(guest.id, guest.email), "Invitation révoquée.")}>Révoquer</button>}</div>)}</div>}
            </div>
            {editable && <div className="wedding-panel"><h4>Collaboration et autorisations</h4><p className="wedding-history-note">Invitez un témoin, un organisateur ou un prestataire. Le lien est personnel et révocable.</p><div style={{ display: "flex", gap: 7, marginTop: 13 }}><input className="wedding-select" style={{ flex: 1, borderRadius: 6 }} type="email" placeholder="prenom@exemple.fr" value={memberEmail} onChange={(event) => setMemberEmail(event.target.value)} /><select className="wedding-select" value={memberRole} onChange={(event) => setMemberRole(event.target.value as WeddingRole)}><option value="witness">Témoin</option><option value="organizer">Organisateur</option><option value="vendor">Prestataire</option></select><button type="button" className="wedding-inline-button" disabled={busy || !onInviteMember} onClick={() => { if (!memberEmail) { setNotice("Une adresse e-mail est requise."); return; } void run(() => onInviteMember!(memberEmail, memberRole), "Invitation de collaboration créée."); }}>Inviter</button></div>{members.length > 0 && <div style={{ marginTop: 18 }}>{members.map((member) => <div className="wedding-data-row" key={member.userId} style={{ gridTemplateColumns: "1.5fr 1fr auto" }}><strong>{member.email || member.userId}</strong><span>{member.role} · {member.status}</span>{!member.current && <button type="button" className="wedding-inline-button" disabled={!onRevokeMember} onClick={() => onRevokeMember && void run(() => onRevokeMember(member.userId), "Accès révoqué.")}>Révoquer</button>}</div>)}</div>}</div>}
          </>}

          {activeFolder === "budget" && <>
            <div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Dossier intelligent</span><h3>Le budget</h3><p>Les montants des prestataires et les présences confirmées alimentent la même prévision.</p></div></div>
            <div className="wedding-metric-grid"><div className="wedding-metric"><span>Enveloppe</span><strong>{formatEuro(data.profile.budget)}</strong></div><div className="wedding-metric"><span>Engagé</span><strong>{formatEuro(budget.committed)}</strong></div><div className="wedding-metric"><span>Prévision</span><strong>{formatEuro(budget.forecast)}</strong></div><div className="wedding-metric"><span>Marge</span><strong>{formatEuro(budget.remaining)}</strong></div></div>
            <div className="wedding-panel"><h4>Enveloppe et hypothèses</h4><div className="wedding-form-grid"><label className="wedding-field">Budget total (€)<input type="number" min={0} value={data.profile.budget} disabled={!editable} onChange={(event) => update({ ...data, profile: { ...data.profile, budget: Number(event.target.value) } })} /></label><label className="wedding-field">Objectif de cagnotte (€)<input type="number" min={0} value={data.profile.fundGoal} disabled={!editable} onChange={(event) => update({ ...data, profile: { ...data.profile, fundGoal: Number(event.target.value) } })} /></label></div><div className="wedding-budget-bar"><span style={{ width: `${Math.min(100, data.profile.budget ? (budget.forecast / data.profile.budget) * 100 : 0)}%` }} /></div><p className="wedding-history-note">Prévision = prestataires + 85 € par présence confirmée. Ce coefficient est une hypothèse de démonstration, pas un devis.</p></div>
            <div className="wedding-panel"><h4>Prestataires et montants</h4>{data.vendors.map((vendor) => <div className="wedding-data-row" key={vendor.id} style={{ gridTemplateColumns: "1.4fr 1fr .7fr" }}><strong>{vendor.name}<br /><span>{vendor.category}</span></strong><input aria-label={`Montant de ${vendor.name}`} type="number" min={0} value={vendor.amount} disabled={!editable} onChange={(event) => update({ ...data, vendors: data.vendors.map((item) => item.id === vendor.id ? { ...item, amount: Number(event.target.value) } : item) })} /><span>{vendor.status}</span></div>)}</div>
          </>}

          {activeFolder === "vendors" && <>
            <div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Dossier partagé</span><h3>Les prestataires</h3><p>Chaque intervention reste liée au même mariage et à ses autorisations.</p></div>{editable && <button type="button" className="wedding-inline-button" onClick={() => update({ ...data, vendors: [...data.vendors, { id: `vendor-${Date.now()}`, name: "Nouveau prestataire", category: "Service", amount: 0, status: "À confirmer", contact: "", notes: "" }] })}><Plus size={13} /> Ajouter</button>}</div>
            <div className="wedding-vendor-grid">{data.vendors.map((vendor) => <article className="wedding-vendor-card" key={vendor.id}><span className="wedding-eyebrow">{vendor.category}</span><h4 style={{ marginTop: 9 }}>{vendor.name}</h4><p>{vendor.contact || "Coordonnées à compléter"}</p><div className="wedding-vendor-card-footer"><strong>{formatEuro(vendor.amount)}</strong><select className="wedding-select" aria-label={`Statut de ${vendor.name}`} value={vendor.status} disabled={!editable} onChange={(event) => update({ ...data, vendors: data.vendors.map((item) => item.id === vendor.id ? { ...item, status: event.target.value } : item) })}><option>Confirmé</option><option>En discussion</option><option>À confirmer</option><option>Terminé</option></select></div>{editable && <input className="wedding-select" style={{ width: "100%", marginTop: 12, borderRadius: 6 }} placeholder="Notes d’intervention" value={vendor.notes} onChange={(event) => update({ ...data, vendors: data.vendors.map((item) => item.id === vendor.id ? { ...item, notes: event.target.value } : item) })} />}</article>)}</div>
          </>}

          {activeFolder === "documents" && <>
            <div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Mémoire documentaire</span><h3>Documents et contrats</h3><p>Les supports se composent à partir des informations déjà renseignées.</p></div></div>
            <div className="wedding-document-grid">{data.documents.map((document) => <article className="wedding-document-card" key={document.id}><span className="wedding-eyebrow">{document.kind}</span><h4 style={{ marginTop: 9 }}>{document.title}</h4><span className="wedding-document-status">{document.status}</span><div style={{ display: "flex", gap: 7, marginTop: 15 }}><button type="button" className="wedding-inline-button" onClick={() => setPreview(document.kind)}>Aperçu</button><button type="button" className="wedding-inline-button" onClick={() => window.print()}><Printer size={12} /> Imprimer</button></div></article>)}</div>
            {preview && <div style={{ marginTop: 25 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}><h4> Aperçu · {preview}</h4><button type="button" className="wedding-inline-button" onClick={() => setPreview(null)}>Fermer</button></div><PaperPreview data={data} kind={preview} /></div>}
          </>}

          {activeFolder === "planning" && <>
            <div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Dossier intelligent</span><h3>Planning et priorités</h3><p>Le programme public, les tâches et le cadran partagent les mêmes moments.</p></div>{editable && <button type="button" className="wedding-inline-button" onClick={() => update({ ...data, events: [...data.events, { id: `event-${Date.now()}`, title: "Nouveau moment", time: "18:00", duration: 60, place: data.profile.place, lane: "Réception", vendorId: "" }] })}><Plus size={13} /> Ajouter</button>}</div>
            <div className="wedding-panel"><h4>Feuille de route</h4>{sortedEvents(data).map((event) => <div className="wedding-data-row" key={event.id} style={{ gridTemplateColumns: ".6fr 1.4fr 1fr .5fr" }}><input aria-label={`Horaire de ${event.title}`} type="time" value={event.time} disabled={!editable} onChange={(e) => update({ ...data, events: data.events.map((item) => item.id === event.id ? { ...item, time: e.target.value } : item) })} /><strong>{event.title}</strong><span>{event.place}</span><input aria-label={`Durée de ${event.title}`} type="number" min={0} value={event.duration} disabled={!editable} onChange={(e) => update({ ...data, events: data.events.map((item) => item.id === event.id ? { ...item, duration: Number(e.target.value) } : item) })} /></div>)}</div>
            <div className="wedding-panel"><h4>Priorités partagées</h4>{data.tasks.map((task) => <label key={task.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 0", borderTop: "1px solid var(--wed-line)", fontSize: 12 }}><input type="checkbox" checked={task.done} disabled={!editable} onChange={(event) => update({ ...data, tasks: data.tasks.map((item) => item.id === task.id ? { ...item, done: event.target.checked } : item) })} /><span style={{ textDecoration: task.done ? "line-through" : "none" }}>{task.title}</span><span style={{ marginLeft: "auto", color: "#99958c" }}>{task.role} · {task.due}</span></label>)}</div>
          </>}

          {activeFolder === "placement" && <><div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Composition automatique</span><h3>Le plan de table</h3><p>Les places se recalculent à partir des confirmations et de la taille des tables.</p></div><label className="wedding-field" style={{ width: 150 }}>Places / table<input type="number" min={2} max={16} value={data.profile.tableSize} disabled={!editable} onChange={(event) => update({ ...data, profile: { ...data.profile, tableSize: Number(event.target.value) } })} /></label></div><div className="wedding-seating-grid">{tables.map((table) => <section className="wedding-seat-table" key={table.number}><h4>Table {table.number}</h4><ul>{table.seats.map((seat, index) => <li key={`${seat}-${index}`}>{seat}</li>)}{!table.seats.length && <li>Places à composer</li>}</ul></section>)}</div></>}

          {activeFolder === "papeterie" && <><div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">La même identité, neuf supports</span><h3>Papeterie du mariage</h3><p>Faire-part, menu, marque-places, programme, plan de table et remerciements.</p></div></div><div className="wedding-document-grid">{["invitation", "menu", "place", "programme", "tables", "merci"].map((kind) => <article className="wedding-document-card" key={kind}><span className="wedding-eyebrow">{kind}</span><h4 style={{ marginTop: 9 }}>{kind === "invitation" ? "Faire-part" : kind === "place" ? "Marque-place" : kind === "tables" ? "Plan de table" : kind.charAt(0).toUpperCase() + kind.slice(1)}</h4><button type="button" className="wedding-inline-button" style={{ marginTop: 15 }} onClick={() => setPreview(kind)}>Composer l’aperçu</button></article>)}</div>{preview && <div style={{ marginTop: 25 }}><PaperPreview data={data} kind={preview} /><button type="button" className="wedding-inline-button" style={{ marginTop: 12 }} onClick={() => window.print()}><Printer size={12} /> Imprimer l’aperçu</button></div>}</>}

          {activeFolder === "souvenirs" && <><div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Mémoire</span><h3>Les souvenirs</h3><p>Gardez les moments qui comptent, sans transformer le mariage en archive figée.</p></div></div><div className="wedding-souvenir-grid">{data.souvenirs.map((souvenir) => <article className="wedding-souvenir-card" key={souvenir.id}>{souvenir.image && <img src={souvenir.image} alt="" style={{ width: "100%", height: 130, objectFit: "cover", marginBottom: 13 }} />}<span className="wedding-eyebrow">Souvenir</span><h4 style={{ marginTop: 9 }}>{souvenir.title}</h4><p>{souvenir.note}</p></article>)}</div>{editable && <div className="wedding-panel" style={{ marginTop: 15 }}><h4>Ajouter un souvenir</h4><div className="wedding-form-grid"><input className="wedding-select" style={{ borderRadius: 6 }} placeholder="Titre" id="souvenir-title" /><input className="wedding-select" style={{ borderRadius: 6 }} placeholder="Note" id="souvenir-note" /></div><button type="button" className="wedding-inline-button" style={{ marginTop: 12 }} onClick={() => { const title = (document.getElementById("souvenir-title") as HTMLInputElement).value.trim(); const note = (document.getElementById("souvenir-note") as HTMLInputElement).value.trim(); if (!title) return; update({ ...data, souvenirs: [...data.souvenirs, { id: `souvenir-${Date.now()}`, title, note, image: "" }] }); }}>Ajouter à la mémoire</button></div>}</>}

          {activeFolder === "day" && <><div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Instrument radial</span><h3>Le cadran Jour J</h3><p>Une lecture d’ensemble du temps, sans replacing le programme détaillé.</p></div><span className="wedding-role-badge"><Clock size={13} /> {daysUntil(data.profile.date)} jours</span></div><div className="wedding-panel"><DayDial data={data} /></div></>}

          {activeFolder === "atelier" && <><div className="wedding-workspace-content-header"><div><span className="wedding-eyebrow">Atelier des mariés</span><h3>Changer de collection</h3><p>Le style change. Les prénoms, la date, le lieu, les invités et les documents restent les mêmes.</p></div>{onOpenBuilder && editable && <button type="button" className="wedding-button wedding-button-small" onClick={onOpenBuilder}>Ouvrir l’éditeur <ArrowUpRight size={14} /></button>}</div><div className="wedding-template-picker">{WEDDING_TEMPLATES.map((template: WeddingTemplate) => <button key={template.slug} type="button" className={`wedding-template-option ${data.template === template.slug ? "active" : ""}`} disabled={!editable} onClick={() => update({ ...data, template: template.slug })}><img src={template.image} alt="" /><span>{template.name}</span></button>)}</div><div className="wedding-panel" style={{ marginTop: 20 }}><h4>Votre identité reste unique</h4><p className="wedding-history-note">Les huit directions artistique sont des presentations éditoriales indépendantes. Aucune donnée n’est dupliquée lors d’un changement de modèle.</p></div></>}
        </main>
      </div>
      <div className="wedding-workspace-dock">{visibleFolders.map((item) => { const Icon = item.icon; return <button key={item.id} type="button" className={`wedding-dock-button ${activeFolder === item.id ? "active" : ""}`} title={item.label} aria-label={item.label} onClick={() => setFolder(item.id)}><Icon size={15} /></button>; })}<span style={{ marginLeft: 8 }}><Rosace size={25} /></span></div>
    </div>
  );
}
