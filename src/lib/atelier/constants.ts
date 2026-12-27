/** Exact Google account allowed into the atelier. Compared lowercased, server-side. */
export const OWNER_EMAIL = "matthieu.lecointre@gmail.com";

export const CONTENT_KEYS = [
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
] as const;

export type ContentKey = (typeof CONTENT_KEYS)[number];

export const HERO_KEYS: ContentKey[] = [
  "hero_title",
  "hero_subtitle",
  "hero_role",
  "hero_question",
  "hero_image",
];

export const TEXT_KEYS: ContentKey[] = [
  "manifesto_title",
  "manifesto",
  "manifesto_quote",
  "portrait_image",
  "participation_title",
  "participation_intro",
];

export const IMAGE_KEYS = new Set<ContentKey>(["hero_image", "portrait_image"]);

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

export function isOwnerEmail(email: string | null | undefined): boolean {
  return (email ?? "").trim().toLowerCase() === OWNER_EMAIL;
}
