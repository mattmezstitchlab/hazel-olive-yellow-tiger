import { useState, type CSSProperties, type FormEvent } from "react";
import { ArrowDown, ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import type { WeddingData, WeddingTemplate } from "@/lib/wedding/types";
import { coupleName, formatDateFr, sortedEvents, templateFor, visibleSections } from "@/lib/wedding/demo";

export type WeddingSiteProps = {
  data: WeddingData;
  template?: WeddingTemplate;
  variant?: "full" | "compact" | "device";
  onRsvp?: (input: { status: "confirmed" | "declined"; count: number; meal: string }) => void | Promise<void>;
  rsvpGuestName?: string;
  rsvpSuccessMessage?: string;
  className?: string;
};

/** One editorial site, rendered at every size and in every collection. */
export function WeddingMiniSite({ data, template, variant = "full", onRsvp, rsvpGuestName = "Votre foyer", rsvpSuccessMessage = "Réponse enregistrée.", className = "" }: WeddingSiteProps) {
  const selected = template ?? templateFor(data);
  const profile = data.profile;
  const sections = visibleSections(data.sections);
  const events = sortedEvents(data).filter((event) => event.lane !== "Coulisses");
  const style = {
    "--wed-paper": selected.palette.paper,
    "--wed-ink": selected.palette.ink,
    "--wed-accent": data.accent || selected.palette.accent,
    "--wed-soft": selected.palette.soft,
  } as CSSProperties;
  const [rsvp, setRsvp] = useState<{ status: "confirmed" | "declined"; count: number; meal: string }>({ status: "confirmed", count: 2, meal: "Menu jardin" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [rsvpError, setRsvpError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!onRsvp || sending) return;
    setSending(true);
    setRsvpError("");
    try {
      await onRsvp(rsvp);
      setSent(true);
    } catch (error) {
      setRsvpError(error instanceof Error ? error.message : "La réponse n’a pas pu être enregistrée.");
    } finally {
      setSending(false);
    }
  };
  const title = coupleName(profile);
  const photo = profile.photo || selected.image;
  const compact = variant !== "full";
  const sectionOrder = (id: string) => {
    const index = sections.findIndex((section) => section.id === id);
    return index < 0 ? 999 : index;
  };

  return (
    <div className={`wedding-mini-site wedding-layout-${selected.layout} wedding-font-${selected.font} ${compact ? "wedding-mini-compact" : ""} ${className}`} style={style}>
      <section className="wedding-cover" aria-label={`Site de mariage de ${title}`}>
        <img src={photo} alt="" className="wedding-cover-image" />
        <div className="wedding-cover-shade" />
        <div className="wedding-cover-nav">
          <span className="wedding-cover-monogram">{profile.first.charAt(0) || "A"}<i>&</i>{profile.second.charAt(0) || "M"}</span>
          {!compact && <div className="wedding-cover-links"><a href="#wedding-histoire">Notre histoire</a><a href="#wedding-programme">Programme</a><a href="#wedding-lieu">Le lieu</a><a href="#wedding-rsvp" className="wedding-cover-rsvp">RSVP</a></div>}
          {compact && <span className="wedding-cover-menu">•••</span>}
        </div>
        <div className="wedding-cover-content">
          <p className="wedding-cover-kicker">Nous nous marions</p>
          <h1>{title}</h1>
          <div className="wedding-cover-meta"><span><CalendarDays size={compact ? 10 : 14} />{formatDateFr(profile.date, compact)}</span><span><MapPin size={compact ? 10 : 14} />{profile.place || "Le lieu à choisir"}</span></div>
          {!compact && <p className="wedding-cover-dedication">{profile.dedication}</p>}
          {!compact && <a href="#wedding-histoire" className="wedding-cover-button">Découvrir notre histoire <ArrowDown size={14} /></a>}
        </div>
        {compact && <div className="wedding-cover-bottom"><span>{formatDateFr(profile.date, true)}</span><span>{profile.place}</span></div>}
      </section>

      {!compact && (
        <div className="wedding-site-body">
          {sections.some((section) => section.id === "histoire") && (
            <section id="wedding-histoire" className="wedding-story-section" style={{ order: sectionOrder("histoire") }}>
              <div className="wedding-section-heading"><span className="wedding-eyebrow">01 · Notre histoire</span><h2>Une page<br /><em>qui nous ressemble.</em></h2></div>
              <div className="wedding-story-copy"><p>{profile.story || "Écrivez ici le début de votre histoire, les rencontres et les moments qui vous ont réuni."}</p><div className="wedding-story-signature">{profile.first} <i>&</i> {profile.second}</div></div>
              <img src={photo} alt="Moment de couple" className="wedding-story-image" />
            </section>
          )}

          {sections.some((section) => section.id === "programme") && (
            <section id="wedding-programme" className="wedding-program-section" style={{ order: sectionOrder("programme") }}>
              <div className="wedding-section-heading"><span className="wedding-eyebrow">02 · Le programme</span><h2>Votre journée,<br /><em>sans course.</em></h2></div>
              <div className="wedding-timeline">
                {events.length ? events.map((event) => <div className="wedding-timeline-row" key={event.id}><time>{event.time}</time><div><h3>{event.title}</h3><p>{event.place}</p></div><span>{event.duration} min</span></div>) : <p className="wedding-empty-note">Le programme se composera avec vous.</p>}
              </div>
            </section>
          )}

          {sections.some((section) => section.id === "lieu") && (
            <section id="wedding-lieu" className="wedding-place-section" style={{ order: sectionOrder("lieu") }}>
              <div className="wedding-place-visual"><img src={photo} alt={profile.place} /><span className="wedding-place-pin"><MapPin size={18} /></span></div>
              <div className="wedding-place-copy"><span className="wedding-eyebrow">03 · Le rendez-vous</span><h2>{profile.place || "Notre lieu"}</h2><p>{profile.address || "Adresse à préciser"}</p><p>{formatDateFr(profile.date)}</p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${profile.place} ${profile.address}`)}`} target="_blank" rel="noreferrer">Ouvrir dans Maps <ArrowUpRight size={14} /></a></div>
            </section>
          )}

          {sections.some((section) => section.id === "galerie") && (
            <section id="wedding-galerie" className="wedding-gallery-section" style={{ order: sectionOrder("galerie") }}><div className="wedding-section-heading"><span className="wedding-eyebrow">04 · Les souvenirs</span><h2>Quelques images<br /><em>pour garder le fil.</em></h2></div><div className="wedding-gallery-grid"><img src="/wedding/gallery-terrace.jpg" alt="Jardin de mariage" /><img src="/wedding/gallery-floral.jpg" alt="Fleurs de mariage" /><img src="/wedding/gallery-reception.jpg" alt="Réception au jardin" /></div></section>
          )}

          {sections.some((section) => section.id === "pratique") && (
            <section id="wedding-pratique" className="wedding-practical-section" style={{ order: sectionOrder("pratique") }}><div><span className="wedding-eyebrow">05 · Infos pratiques</span><h2>Tout est prêt<br /><em>pour vous.</em></h2></div><div className="wedding-practical-grid"><div><h3>Se déplacer</h3><p>Le domaine est accessible en voiture. Des navettes sont organisées depuis le village.</p></div><div><h3>Se loger</h3><p>Quelques chambres sont réservées pour les proches. Écrivez-nous pour recevoir les adresses.</p></div><div><h3>Apporter</h3><p>De bonnes chaussures, une veste pour la soirée et votre plus beau sourire.</p></div></div></section>
          )}

          {sections.some((section) => section.id === "rsvp") && (
            <section id="wedding-rsvp" className="wedding-rsvp-section" style={{ order: sectionOrder("rsvp") }}>
              <div className="wedding-section-heading"><span className="wedding-eyebrow">06 · RSVP</span><h2>Serrez-vous<br /><em>parmi nous.</em></h2><p>Votre réponse nous aide à composer la journée avec justesse.</p></div>
              {onRsvp ? <form onSubmit={submit} className="wedding-rsvp-form"><p className="wedding-rsvp-guest">{rsvpGuestName}</p><label>Votre réponse<select value={rsvp.status} onChange={(event) => setRsvp({ ...rsvp, status: event.target.value as "confirmed" | "declined" })}><option value="confirmed">Avec plaisir</option><option value="declined">Avec regret</option></select></label><label>Nombre de personnes<input type="number" min={1} max={100} value={rsvp.count} onChange={(event) => setRsvp({ ...rsvp, count: Number(event.target.value) })} /></label><label>Menu souhaité<input value={rsvp.meal} onChange={(event) => setRsvp({ ...rsvp, meal: event.target.value })} placeholder="Menu jardin, végétarien…" /></label><button type="submit" className="wedding-button" disabled={sending}>{sending ? "Envoi…" : "Envoyer ma réponse"} <ArrowUpRight size={15} /></button>{sent && <p role="status" className="wedding-form-success">{rsvpSuccessMessage}</p>}{rsvpError && <p role="alert" className="wedding-form-error">{rsvpError}</p>}</form> : <div className="wedding-invitation-note"><p>Votre réponse se fait depuis votre invitation personnelle.</p><a href="/invites" className="wedding-button">Accéder à mon invitation <ArrowUpRight size={15} /></a></div>}
            </section>
          )}
        </div>
      )}
      {compact && <div className="wedding-compact-caption"><span>{selected.name}</span><span>AIME® Wedding</span></div>}
    </div>
  );
}
