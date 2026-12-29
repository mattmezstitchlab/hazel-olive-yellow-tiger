import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { WeddingInvitationView } from "@/lib/wedding/types";
import { createBlankWedding } from "@/lib/wedding/demo";
import { submitWeddingRsvp } from "@/lib/wedding/server";
import { errorText } from "@/components/aime/media";
import { WeddingLogo } from "./brand";
import { WeddingMiniSite } from "./mini-site";
import { AcceptInvitation } from "./experience";

export type InvitationResult = WeddingInvitationView | { collaboration: true; weddingId: string; email: string; role: string; status: string } | null;

export function WeddingInvitationPage({ token, invitation }: { token: string; invitation: InvitationResult }) {
  const [notice, setNotice] = useState("");
  if (!invitation) return <div className="wedding-page"><header className="wedding-header"><div className="wedding-header-inner"><WeddingLogo /></div></header><main className="wedding-info-hero"><span className="wedding-eyebrow">Invitation</span><h1>Ce lien n’est<br /><em>plus valide.</em></h1><p>Il a peut-être expiré, été révoqué ou ne correspond plus à un foyer. Contactez les mariés pour recevoir un nouveau lien personnel.</p><a href="/" className="wedding-button">Retour à AIME Wedding <ArrowUpRight size={14} /></a></main></div>;
  if ("collaboration" in invitation) return <div className="wedding-page"><header className="wedding-header"><div className="wedding-header-inner"><WeddingLogo /><a href="/login" className="wedding-space-link">Se connecter</a></div></header><main className="wedding-info-hero"><span className="wedding-eyebrow">Invitation de collaboration</span><h1>Rejoignez<br /><em>ce bureau privé.</em></h1><p>Invitation pour {invitation.email} · rôle {invitation.role}. La vérification du compte est obligatoire avant l’accès.</p><AcceptInvitation token={token} onAccepted={(weddingId) => { window.location.assign(`/mon-espace?wedding=${encodeURIComponent(weddingId)}`); }} />{notice && <p role="status">{notice}</p>}</main></div>;
  const data = createBlankWedding(invitation.template);
  data.template = invitation.template;
  data.profile = { ...data.profile, ...invitation.profile };
  data.events = invitation.events;
  data.guests = [{ ...invitation.guest, email: "", notes: "", table: 1 }];
  return <div className="wedding-invitation-page"><header className="wedding-demo-topbar"><div className="wedding-demo-topbar-inner"><WeddingLogo /><span className="wedding-demo-label">Invitation personnelle · lien protégé</span><span className="wedding-role-badge" style={{ marginLeft: "auto" }}>RSVP</span></div></header><main className="wedding-demo-main">{notice && <p role="status" className="wedding-save-status">{notice}</p>}<div className="wedding-demo-recto"><WeddingMiniSite data={data} rsvpGuestName={invitation.guest.name} rsvpSuccessMessage="Réponse enregistrée sur le serveur." onRsvp={async (input) => { try { await submitWeddingRsvp({ data: { token, status: input.status, count: input.count, meal: input.meal } }); setNotice("Votre réponse a été enregistrée. Vous pouvez la modifier avec ce lien."); } catch (error) { setNotice(errorText(error)); throw error; } }} /></div></main></div>;
}
