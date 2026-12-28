/** Exact Google account allowed into the atelier. Compared lowercased, server-side. */
export const OWNER_EMAIL = "matthieu.lecointre@gmail.com";

export const CONTENT_KEYS = [
  // — Hero (original) —
  "hero_title",
  "hero_subtitle",
  "hero_role",
  "hero_question",
  "hero_image",
  "portrait_image",
  "manifesto_title",
  "manifesto",
  "manifesto_quote",
  "participation_title",
  "participation_intro",
  // — Section AIME OS —
  "aime_os_title",
  "aime_os_description",
  "aime_os_visual",
  "aime_os_discover",
  "aime_os_compose",
  // — Section Dossiers intelligents —
  "dossiers_title",
  "dossiers_description",
  "dossiers_visual",
  // — Section AI + ME —
  "ai_me_title",
  "ai_me_description",
  "ai_me_visual",
  // — Section Technologies —
  "technologies_title",
  "technologies_description",
  // — Section Artothèque —
  "artothèque_title",
  "artothèque_description",
  "artothèque_visual",
  // — Section participation (already has title/intro, keep) —
  // — Métiers —
  "metiers_title",
  "metiers_description",
  "metiers_config",
] as const;

export type ContentKey = (typeof CONTENT_KEYS)[number];

export const HERO_KEYS: ContentKey[] = [
  "hero_title",
  "hero_subtitle",
  "hero_role",
  "hero_question",
  "hero_image",
];

/** Original manifeste / participation texts — preserved verbatim. */
export const TEXT_KEYS: ContentKey[] = [
  "manifesto_title",
  "manifesto",
  "manifesto_quote",
  "portrait_image",
  "participation_title",
  "participation_intro",
];

/** New homepage section copy blocks, editable from the atelier. */
export const SECTION_KEYS: ContentKey[] = [
  "aime_os_title",
  "aime_os_description",
  "aime_os_visual",
  "aime_os_discover",
  "aime_os_compose",
  "dossiers_title",
  "dossiers_description",
  "dossiers_visual",
  "ai_me_title",
  "ai_me_description",
  "ai_me_visual",
  "technologies_title",
  "technologies_description",
  "artothèque_title",
  "artothèque_description",
  "artothèque_visual",
  "metiers_title",
  "metiers_description",
];

/** All keys that hold an image value (data-url or https url). A Set so the
 *  server's `cleanMedia` can branch on membership. */
export const IMAGE_KEYS = new Set<ContentKey>([
  "hero_image",
  "portrait_image",
  "aime_os_visual",
  "dossiers_visual",
  "ai_me_visual",
  "artothèque_visual",
]);

export const CATEGORIES = [
  "IA",
  "Architecture numérique",
  "UX/UI",
  "Direction artistique",
  "Mémoire",
  "Musique",
  "Société",
  "Expérimentations",
] as const;

export const STATES = [
  "Proposition",
  "Hypothèse",
  "Recherche",
  "Expérimentation",
  "Prototype",
  "À tester",
  "Développement",
  "Disponible",
  "Archivé",
] as const;

export const SIZES = ["wide", "portrait", "square", "full", "small"] as const;

export const STATUS_CLASS: Record<string, string> = {
  Proposition: "bg-gris",
  Hypothèse: "bg-lavande",
  Recherche: "bg-ciel",
  Expérimentation: "bg-mint",
  Prototype: "bg-rose",
  "À tester": "bg-rose",
  Développement: "bg-ciel",
  Disponible: "bg-mint",
  Archivé: "bg-gris",
};

// — Technologies AIME (§7) — development states, no invented performance —
export const TECH_STATES = ["Recherche", "Hypothèse", "En développement", "À tester", "Disponible", "Archivé"] as const;

export const TECH_STATE_CLASS: Record<string, string> = {
  Recherche: "bg-ciel",
  Hypothèse: "bg-lavande",
  "En développement": "bg-ciel",
  "À tester": "bg-rose",
  Disponible: "bg-mint",
  Archivé: "bg-gris",
};

export const TECH_CATEGORIES = ["Moteur", "Recherche", "Architecture"] as const;

// — Artothèque (§8) — states and configurable access modalities —
export const ARTO_STATES = ["Concept", "Recherche", "En développement", "À tester", "Disponible", "En évolution"] as const;

export const ARTO_STATE_CLASS: Record<string, string> = {
  Concept: "bg-gris",
  Recherche: "bg-ciel",
  "En développement": "bg-ciel",
  "À tester": "bg-rose",
  Disponible: "bg-mint",
  "En évolution": "bg-lavande",
};

export const ARTO_MODALITÉS = [
  "Accès libre",
  "Démonstration",
  "Prêt",
  "Location",
  "Licence",
  "Abonnement",
  "Contribution",
  "Création sur mesure",
] as const;

export const ARTO_ENTRIES = ["Les visions", "Les prototypes", "Les réalisations", "Les possibles"] as const;

// — Métiers (§9) — each page recognises a daily life —
export const MÉTIERS: { slug: string; label: string; need: string; tools: string[] }[] = [
  {
    slug: "entreprises",
    label: "Entreprises",
    need: "Une plateforme qui structure la mémoire collective sans alourdir le travail.",
    tools: ["AIME OS", "Dossiers intelligents", "MÉMOIRE"],
  },
  {
    slug: "associations",
    label: "Associations",
    need: "Garder le fil d’un projet porté à plusieurs, sans le perdre.",
    tools: ["Dossiers intelligents", "MÉMOIRE", "FORMULES"],
  },
  {
    slug: "artistes",
    label: "Artistes",
    need: "Présenter une création comme un objet éditorial, pas un post.",
    tools: ["Artothèque", "Applications", "AI + ME"],
  },
  {
    slug: "musiciens",
    label: "Musiciens",
    need: "Un agenda et une présence qui servent l’écoute.",
    tools: ["Applications", "AIME OS", "FORMULES"],
  },
  {
    slug: "photographes",
    label: "Photographes",
    need: "Une galerie qui évolue avec le regard porté sur un travail.",
    tools: ["Artothèque", "Applications"],
  },
  {
    slug: "prestataires",
    label: "Prestataires",
    need: "Rendre lisible une offre de services sans jargon.",
    tools: ["AIME OS", "FORMULES", "PRISME"],
  },
  {
    slug: "mariage",
    label: "Professionnels du mariage",
    need: "Un mini-site de mariage qui reste un objet éditorial.",
    tools: ["Dossiers intelligents", "AIME OS", "AI + ME"],
  },
  {
    slug: "familles",
    label: "Familles",
    need: "Conserver des traces sans les figer dans un archivage lourd.",
    tools: ["MÉMOIRE", "Dossiers intelligents"],
  },
  {
    slug: "education",
    label: "Éducation",
    need: "Des outils qui rendent du temps, sans les commander.",
    tools: ["AIME OS", "FORMULES", "AGENTIC DESIGN SYSTEM"],
  },
  {
    slug: "particuliers",
    label: "Particuliers",
    need: "Un environnement numérique qui s’adapte à un quotidien.",
    tools: ["AIME OS", "Dossiers intelligents", "AI + ME"],
  },
];

/** Section metadata for the homepage — drives ordering & anchors. */
export const HOME_SECTIONS = [
  { key: "aime-os", anchor: "aime-os", label: "AIME OS" },
  { key: "dossiers", anchor: "dossiers", label: "Dossiers intelligents" },
  { key: "ai-me", anchor: "ai-me", label: "AI + ME" },
  { key: "technologies", anchor: "technologies", label: "Technologies" },
  { key: "artothèque", anchor: "artothèque", label: "Artothèque" },
  { key: "manifesto", anchor: "manifeste", label: "Manifeste" },
  { key: "participation", anchor: "participer", label: "Participation" },
] as const;

export function isOwnerEmail(email: string | null | undefined): boolean {
  return (email ?? "").trim().toLowerCase() === OWNER_EMAIL;
}
