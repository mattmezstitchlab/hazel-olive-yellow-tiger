import { useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { WEDDING_TEMPLATES } from "@/lib/wedding/templates";
import { createDemoWedding, weddingBudget, weddingCounts } from "@/lib/wedding/demo";
import type { WeddingData } from "@/lib/wedding/types";
import { WeddingFooter, WeddingHeader, Rosace } from "./brand";
import { WeddingMiniSite } from "./mini-site";

const TOOLS = [
  { id: "invites", label: "Invités", title: "Qui vient, qui hésite.", value: "invited", note: "Une réponse d’invité met à jour les présences, les repas et le placement sans ressaisir quoi que ce soit." },
  { id: "budget", label: "Budget", title: "Ce qui est prévu. Ce qui est engagé.", value: "budget", note: "Les prestataires et les confirmations alimentent une prévision commune, lisible par les mariés." },
  { id: "planning", label: "Planning", title: "Une journée qui respire.", value: "events", note: "Le programme public et le cadran Jour J lisent les mêmes moments, aux mêmes horaires." },
  { id: "prestataires", label: "Prestataires", title: "Le bon fil, au bon moment.", value: "vendors", note: "Chaque prestataire voit ses interventions et ses documents autorisés, jamais le reste du mariage." },
] as const;

function DeviceShowcase({ data }: { data: WeddingData }) {
  const template = WEDDING_TEMPLATES.find((item) => item.slug === data.template) ?? WEDDING_TEMPLATES[0];
  return (
    <div className="wedding-device-stage" aria-label="Le même mini-site sur ordinateur, tablette et téléphone">
      <div className="wedding-device wedding-macbook">
        <div className="wedding-macbook-screen"><div className="wedding-macbook-screen-inner"><WeddingMiniSite data={data} template={template} variant="device" /></div></div>
        <div className="wedding-macbook-base" />
      </div>
      <div className="wedding-device wedding-ipad"><div className="wedding-ipad-screen"><WeddingMiniSite data={data} template={template} variant="device" /></div></div>
      <div className="wedding-device wedding-iphone"><div className="wedding-iphone-screen"><WeddingMiniSite data={data} template={template} variant="device" /></div></div>
    </div>
  );
}

function ConsequenceDemo() {
  const [tool, setTool] = useState<(typeof TOOLS)[number]["id"]>("invites");
  const [data, setData] = useState<WeddingData>(() => createDemoWedding());
  const counts = weddingCounts(data);
  const budget = weddingBudget(data);
  const active = TOOLS.find((item) => item.id === tool)!;
  const respond = () => {
    setData((current) => ({
      ...current,
      guests: current.guests.map((guest) => guest.id === "reserve" ? { ...guest, status: "confirmed" as const, confirmed: 2, count: 2 } : guest),
    }));
  };
  return (
    <section id="fonctionnalites" className="wedding-section wedding-convergence">
      <div className="wedding-convergence-grid">
        <div className="wedding-convergence-copy">
          <span className="wedding-eyebrow">Une intelligence transversale</span>
          <h2 className="wedding-section-title">Les outils dispersés<br /><em>se réunissent.</em></h2>
          <p>Site internet, tableur, agenda, formulaires, documents et coordination : AIME Wedding fait dialoguer les mêmes informations, une seule fois.</p>
          <div className="wedding-tool-tabs" role="tablist" aria-label="Outils du mariage">
            {TOOLS.map((item) => <button key={item.id} type="button" role="tab" aria-selected={tool === item.id} className={`wedding-tool-tab ${tool === item.id ? "active" : ""}`} onClick={() => setTool(item.id)}>{item.label}</button>)}
          </div>
          <a href="/demo" className="wedding-button wedding-button-secondary" style={{ marginTop: 28 }}>Ouvrir la démonstration <ArrowUpRight size={15} /></a>
        </div>
        <div className="wedding-consequence-panel" role="tabpanel">
          <div className="wedding-consequence-top"><div><span className="wedding-eyebrow">{active.label} · vue liée</span><h3>{active.title}</h3></div><Rosace size={54} /></div>
          {tool === "invites" && <><div className="wedding-consequence-value">{counts.confirmed}<span style={{ fontSize: 25 }}> / {counts.invited}</span></div><div className="wedding-consequence-details"><div className="wedding-consequence-detail"><strong>{counts.confirmed}</strong><span>présences confirmées</span></div><div className="wedding-consequence-detail"><strong>{counts.pending}</strong><span>réponses en attente</span></div><div className="wedding-consequence-detail"><strong>{counts.declined}</strong><span>absences</span></div></div><button type="button" onClick={respond} className="wedding-inline-button" style={{ marginTop: 25 }}>Simuler une réponse dans la démo</button></>}
          {tool === "budget" && <><div className="wedding-consequence-value">{budget.forecast.toLocaleString("fr-FR")} €</div><div className="wedding-consequence-details"><div className="wedding-consequence-detail"><strong>{budget.committed.toLocaleString("fr-FR")} €</strong><span>engagé prestataires</span></div><div className="wedding-consequence-detail"><strong>{data.profile.budget.toLocaleString("fr-FR")} €</strong><span>enveloppe prévue</span></div><div className="wedding-consequence-detail"><strong>{budget.remaining.toLocaleString("fr-FR")} €</strong><span>marge prévisionnelle</span></div></div></>}
          {tool === "planning" && <><div className="wedding-consequence-value">{data.events.length}</div><div className="wedding-consequence-details"><div className="wedding-consequence-detail"><strong>{data.events[0]?.time}</strong><span>premier moment</span></div><div className="wedding-consequence-detail"><strong>{data.events.at(-1)?.time}</strong><span>dernière danse</span></div><div className="wedding-consequence-detail"><strong>{data.profile.date.slice(0, 4)}</strong><span>année du Jour J</span></div></div></>}
          {tool === "prestataires" && <><div className="wedding-consequence-value">{data.vendors.length}</div><div className="wedding-consequence-details"><div className="wedding-consequence-detail"><strong>{data.vendors.filter((vendor) => vendor.status === "Confirmé").length}</strong><span>prestataires confirmés</span></div><div className="wedding-consequence-detail"><strong>{data.tasks.filter((task) => !task.done).length}</strong><span>tâches à coordonner</span></div><div className="wedding-consequence-detail"><strong>{data.documents.length}</strong><span>supports liés</span></div></div></>}
          <p className="wedding-consequence-note">{active.note} <strong>Données fictives de démonstration.</strong></p>
        </div>
      </div>
    </section>
  );
}

export function WeddingLanding() {
  const [data, setData] = useState<WeddingData>(() => createDemoWedding());
  const track = useRef<HTMLDivElement>(null);
  const selectedIndex = Math.max(0, WEDDING_TEMPLATES.findIndex((template) => template.slug === data.template));
  const selectTemplate = (slug: string) => setData((current) => ({ ...current, template: slug }));
  const scroll = (direction: number) => track.current?.scrollBy({ left: direction * 330, behavior: "smooth" });
  const collections = useMemo(() => WEDDING_TEMPLATES, []);
  return (
    <div className="wedding-landing">
      <WeddingHeader />
      <main>
        <section className="wedding-hero">
          <div className="wedding-hero-copy">
            <p className="wedding-hero-kicker">AIME® Wedding · Le mariage, en entier</p>
            <h1>Votre mariage,<em>recto verso.</em></h1>
            <p className="wedding-hero-subtitle">Un site pour partager votre histoire.<br />Un espace privé pour tout organiser.</p>
            <div className="wedding-hero-actions"><a href="/builder" className="wedding-button">Créer notre site <ArrowUpRight size={16} /></a><a href="#modeles" className="wedding-button wedding-button-secondary">Découvrir les modèles <ArrowDown size={15} /></a></div>
            <a href="/demo?vue=verso" className="wedding-try-link"><span className="wedding-try-icon"><Play size={11} fill="currentColor" /></span> Essayer le recto verso</a>
            <p className="wedding-hero-note">Un mariage témoin vous attend · Camille & Gabriel · sans inscription</p>
          </div>
          <DeviceShowcase data={data} />
        </section>

        <section className="wedding-template-rail" aria-label="Choisir un modèle pour les trois écrans">
          <div className="wedding-rail-heading"><span>Eight directions · un seul mariage</span><div className="wedding-rail-controls"><button type="button" className="wedding-rail-arrow" aria-label="Modèles précédents" onClick={() => scroll(-1)}><ArrowLeft size={14} /></button><button type="button" className="wedding-rail-arrow" aria-label="Modèles suivants" onClick={() => scroll(1)}><ArrowRight size={14} /></button></div></div>
          <div className="wedding-template-track" ref={track}>
            {collections.map((template) => <button key={template.slug} type="button" className={`wedding-template-choice ${selectedIndex === collections.indexOf(template) ? "active" : ""}`} onClick={() => selectTemplate(template.slug)} aria-pressed={data.template === template.slug}><span className="wedding-template-choice-image"><img src={template.image} alt="" /></span><span className="wedding-template-choice-name">{template.name}</span></button>)}
          </div>
        </section>

        <ConsequenceDemo />

        <section id="modeles" className="wedding-section">
          <div className="wedding-section-heading-row"><div><span className="wedding-eyebrow">Huit Collections éditoriales</span><h2 className="wedding-section-title">Une voix pour<br /><em>chaque histoire.</em></h2></div><p className="wedding-section-intro">Chacun est editable. Vos prénoms, votre date, votre lieu et votre photographie se répercutent instantanément, sans perdre une information.</p></div>
          <div className="wedding-collections-grid">
            {collections.map((template) => <a key={template.slug} href={`/demo?modele=${template.slug}`} className="wedding-collection-card"><img src={template.image} alt={`Direction artistique ${template.name}`} loading="lazy" /><div className="wedding-collection-card-content"><div><h3>{template.name}</h3><p>{template.tagline}</p></div><span className="wedding-collection-arrow"><ArrowUpRight size={17} /></span></div></a>)}
          </div>
          <div style={{ marginTop: 30, textAlign: "center" }}><a href="/modeles" className="wedding-button wedding-button-secondary">Voir la galerie et personnaliser <ArrowUpRight size={15} /></a></div>
        </section>

        <section className="wedding-section wedding-recto-section">
          <div className="wedding-recto-grid">
            <div className="wedding-recto-copy"><span className="wedding-eyebrow">La transformation PRISME</span><h2 className="wedding-section-title">Derrière le site,<br /><em>votre bureau.</em></h2><p>Activez la rosace depuis votre mini-site pour traverser votre création. Retrouvez vos invités, votre budget, vos prestataires, vos documents et votre cadran Jour J.</p><a href="/demo?vue=verso" className="wedding-button">Essayer le recto verso <ArrowUpRight size={16} /></a></div>
            <div className="wedding-recto-visual" aria-hidden="true"><div className="wedding-recto-paper wedding-recto-paper-front"><img src="/wedding/hero-camille-gabriel.jpg" alt="" /><div className="wedding-recto-paper-content"><span className="wedding-eyebrow">Nous nous marions</span><h3>Camille & Gabriel</h3><p>26 juin 2027 · Domaine du Mont Noir</p></div></div><div className="wedding-recto-paper wedding-recto-paper-back"><div className="wedding-recto-paper-content"><span className="wedding-eyebrow">Bureau privé</span><h3>Tout est lié.</h3><p>Invités · Budget · Prestataires<br />Documents · Planning · Placement<br />Papeterie · Souvenirs · Jour J</p><Rosace size={62} /></div></div><div className="wedding-recto-rosace"><Rosace size={65} /></div></div>
          </div>
        </section>

        <section className="wedding-section">
          <div className="wedding-section-heading-row"><div><span className="wedding-eyebrow">Des expériences distinctes</span><h2 className="wedding-section-title">Chacun sa place.<br /><em>Tout le monde avance.</em></h2></div><p className="wedding-section-intro">Les mariés organisent. Les invités répondent. Les prestataires voient leurs interventions. Les témoins coordonnent. Les autorisations sont vérifiées côté serveur.</p></div>
          <div className="wedding-roles-grid">
            {[{ n: "01", title: "Mariés", text: "Personnaliser, inviter, organiser et publier en toute autonomie.", href: "/builder" }, { n: "02", title: "Invités", text: "Consulter le programme et répondre avec repas et accompagnants.", href: "/invites" }, { n: "03", title: "Prestataires", text: "Retrouver leurs mariages, interventions et documents autorisés.", href: "/prestataires" }, { n: "04", title: "Témoins & organisateurs", text: "Suivre les priorités et coordonner les moments partagés.", href: "/demo?role=organizer" }].map((role) => <article className="wedding-role-card" key={role.n}><span className="wedding-role-number">{role.n}</span><h3>{role.title}</h3><p>{role.text}</p><a href={role.href}>Découvrir <ArrowUpRight size={14} /></a></article>)}
          </div>
        </section>

        <section className="wedding-cta"><span className="wedding-eyebrow">AIME® Wedding</span><h2>Concevoir une fois.<br /><em>Composer à l’infini.</em></h2><p>moins de complexité. Plus de temps pour s’aimer.</p><a href="/demo" className="wedding-button">Rencontrer Camille & Gabriel <ArrowUpRight size={16} /></a></section>
      </main>
      <WeddingFooter />
    </div>
  );
}
