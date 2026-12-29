import { ArrowUpRight } from "lucide-react";
import { WEDDING_TEMPLATES } from "@/lib/wedding/templates";
import { WeddingFooter, WeddingHeader } from "./brand";

export type WeddingInfoKind = "modeles" | "fonctionnalites" | "tarifs" | "invites" | "prestataires";

const COPY: Record<WeddingInfoKind, { eyebrow: string; title: string; italic: string; intro: string }> = {
  modeles: { eyebrow: "Huit Collections éditoriales", title: "Une voix pour", italic: "chaque histoire.", intro: "Choisissez une direction artistique, puis personnalisez le même contenu sans dupliquer vos informations." },
  fonctionnalites: { eyebrow: "Le mariage, en entier", title: "Le recto partage.", italic: "Le verso organise.", intro: "Site, bureau, papeterie et coordination partagent une source de données unique et des autorisations distinctes." },
  tarifs: { eyebrow: "Des offres lisibles", title: "À votre mesure,", italic: "sans complexité.", intro: "La tarification sera définie avec vous. Aucune offre ou montant n’est inventé dans cette démonstration." },
  invites: { eyebrow: "Pour les invités", title: "Votre place,", italic: "votre réponse.", intro: "Chaque foyer reçoit un lien personnel pour consulter le programme et répondre avec ses repas et accompagnants." },
  prestataires: { eyebrow: "Pour les prestataires", title: "Votre intervention,", italic: "au bon endroit.", intro: "Retrouvez vos moments, vos documents autorisés et vos échanges dans un espace privé propre à chaque mariage." },
};

export function WeddingInfoPage({ kind }: { kind: WeddingInfoKind }) {
  const copy = COPY[kind];
  return <div className="wedding-page"><WeddingHeader /><main>
    <section className="wedding-info-hero"><span className="wedding-eyebrow">{copy.eyebrow}</span><h1>{copy.title}<br /><em>{copy.italic}</em></h1><p>{copy.intro}</p><div className="wedding-hero-actions"><a href={kind === "invites" ? "/demo?role=guest" : kind === "prestataires" ? "/mon-espace" : "/builder"} className="wedding-button">{kind === "invites" ? "Essayer le parcours invité" : kind === "prestataires" ? "Ouvrir mon espace" : "Composer notre site"} <ArrowUpRight size={15} /></a><a href="/demo" className="wedding-button wedding-button-secondary">Voir le mariage témoin</a></div></section>
    {kind === "modeles" && <section className="wedding-info-grid">{WEDDING_TEMPLATES.map((template) => <article className="wedding-info-card" key={template.slug}><img src={template.image} alt="" style={{ width: "100%", height: 170, objectFit: "cover" }} /><h2>{template.name}</h2><p>{template.description}</p><a href={`/demo?modele=${template.slug}`}>Personnaliser ce modèle <ArrowUpRight size={13} /></a></article>)}</section>}
    {kind === "fonctionnalites" && <section className="wedding-info-grid">{[
      ["01", "L’Atelier des mariés", "Édition directe, collections, sections, médias, brouillons, autosave et publication contrôlée."],
      ["02", "Le bureau privé", "Invités, budget, prestataires, documents, planning, placement, papeterie, souvenirs et Jour J."],
      ["03", "PRISME", "Une transition entre le site public et le bureau, sans dupliquer les données."],
      ["04", "Les invités", "Un RSVP personnel, des repas et des places qui alimentent les outils liés."],
      ["05", "Les prestataires", "Des interventions et documents limités à leurs autorisations."],
      ["06", "L’historique", "Des révisions restaurables, avec une nouvelle révision à chaque restauration."],
    ].map(([number, title, text]) => <article className="wedding-info-card" key={number}><span className="wedding-role-number">{number}</span><h2>{title}</h2><p>{text}</p></article>)}</section>}
    {kind === "tarifs" && <section className="wedding-info-grid">{[
      ["Atelier Mariés", "La création et la publication de votre site.", "Personnalisation · invités · publication"],
      ["Atelier Couple", "L’organisation partagée du mariage.", "Budget · prestataires · planning · documents"],
      ["Espace Invité", "Une expérience simple et personnelle.", "Programme · RSVP · informations pratiques"],
    ].map(([title, text, features]) => <article className="wedding-info-card wedding-price-card" key={title}><span className="wedding-eyebrow">Sur mesure</span><h2>{title}</h2><strong>À définir</strong><p>{text}</p><ul><li>{features}</li><li>Tarification transparente convenue ensemble</li></ul><a href="/builder">Parler de notre projet <ArrowUpRight size={13} /></a></article>)}</section>}
    {kind === "invites" && <section className="wedding-info-grid">{[
      ["Votre lien", "L’invitation est personnelle et révocable. Elle ne doit pas être publiée."],
      ["Votre réponse", "Confirmez ou déclinez votre présence, puis précisez le menu et le nombre de personnes."],
      ["Le programme", "Le recto vous donne les horaires et le lieu, sans exposer le budget ou les contacts privés."],
    ].map(([title, text]) => <article className="wedding-info-card" key={title}><h2>{title}</h2><p>{text}</p></article>)}</section>}
    {kind === "prestataires" && <section className="wedding-info-grid">{[
      ["Votre mariage", "Chaque accès est rattaché à un mariage et, si nécessaire, à un prestataire."],
      ["Vos moments", "Le planning partage uniquement les interventions autorisées."],
      ["Vos documents", "Les contrats et supports prestataires restent dans l’espace privé."],
    ].map(([title, text]) => <article className="wedding-info-card" key={title}><h2>{title}</h2><p>{text}</p></article>)}</section>}
  </main><WeddingFooter /></div>;
}
