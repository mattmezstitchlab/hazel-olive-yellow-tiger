/** Shared, JSON-safe domain model for AIME Wedding. */
export type WeddingRole = "couple" | "guest" | "vendor" | "witness" | "organizer" | "admin";

export type WeddingProfile = {
  first: string;
  second: string;
  date: string;
  place: string;
  address: string;
  photo: string;
  story: string;
  dedication: string;
  menu: string;
  budget: number;
  tableSize: number;
  fundGoal: number;
};

export type WeddingSection = {
  id: string;
  title: string;
  visible: boolean;
  order: number;
};

export type WeddingGuest = {
  id: string;
  name: string;
  email: string;
  count: number;
  confirmed: number;
  declined: number;
  meal: string;
  table: number;
  status: "pending" | "confirmed" | "declined";
  notes: string;
};

export type WeddingVendor = {
  id: string;
  name: string;
  category: string;
  amount: number;
  status: string;
  contact: string;
  notes: string;
};

export type WeddingTask = {
  id: string;
  title: string;
  due: string;
  role: string;
  done: boolean;
};

export type WeddingDocument = {
  id: string;
  title: string;
  kind: string;
  status: string;
  url: string;
  /** Optional owner of a private provider document. */
  vendorId?: string;
};

export type WeddingEvent = {
  id: string;
  title: string;
  time: string;
  duration: number;
  place: string;
  lane: string;
  vendorId: string;
};

export type WeddingSouvenir = {
  id: string;
  title: string;
  note: string;
  image: string;
};

export type WeddingData = {
  profile: WeddingProfile;
  template: string;
  /** Optional couple-specific accent; template palette remains the fallback. */
  accent?: string;
  sections: WeddingSection[];
  guests: WeddingGuest[];
  vendors: WeddingVendor[];
  tasks: WeddingTask[];
  documents: WeddingDocument[];
  events: WeddingEvent[];
  souvenirs: WeddingSouvenir[];
};

export type WeddingTemplate = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  palette: {
    paper: string;
    ink: string;
    accent: string;
    soft: string;
  };
  font: "editorial" | "sans" | "display";
  layout: "eternal" | "dolce" | "botanical" | "riviera" | "midnight" | "poetry" | "studio" | "disco";
  image: string;
  features: string[];
  published: boolean;
  version: number;
};

export type WeddingSummary = {
  id: string;
  slug: string;
  template: string;
  status: "draft" | "published";
  revision: number;
  first: string;
  second: string;
  date: string;
  role: WeddingRole;
  updatedAt: string;
};

export type WeddingWorkspace = {
  id: string;
  slug: string;
  status: "draft" | "published";
  revision: number;
  role: WeddingRole;
  data: WeddingData;
};

export type WeddingPublicView = {
  slug: string;
  template: string;
  profile: Pick<WeddingProfile, "first" | "second" | "date" | "place" | "photo" | "story" | "dedication" | "menu">;
  sections: WeddingSection[];
  events: WeddingEvent[];
};

export type WeddingInvitationView = {
  slug: string;
  template: string;
  profile: Pick<WeddingProfile, "first" | "second" | "date" | "place" | "photo" | "dedication">;
  guest: Pick<WeddingGuest, "id" | "name" | "count" | "confirmed" | "declined" | "meal" | "status">;
  events: WeddingEvent[];
};

export const WEDDING_ROLES: { id: WeddingRole; label: string; description: string }[] = [
  { id: "couple", label: "Mariés", description: "Créer, organiser et publier." },
  { id: "guest", label: "Invité", description: "Consulter et répondre au RSVP." },
  { id: "vendor", label: "Prestataire", description: "Voir ses interventions et documents." },
  { id: "witness", label: "Témoin", description: "Coordonner quelques moments." },
  { id: "organizer", label: "Organisateur", description: "Suivre le projet en commun." },
];

export const DEFAULT_SECTIONS: WeddingSection[] = [
  { id: "histoire", title: "Notre histoire", visible: true, order: 1 },
  { id: "programme", title: "Programme", visible: true, order: 2 },
  { id: "lieu", title: "Le lieu", visible: true, order: 3 },
  { id: "rsvp", title: "RSVP", visible: true, order: 4 },
  { id: "galerie", title: "Galerie", visible: true, order: 5 },
  { id: "pratique", title: "Infos pratiques", visible: true, order: 6 },
];
