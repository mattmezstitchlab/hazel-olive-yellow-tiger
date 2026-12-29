import type {
  WeddingData,
  WeddingGuest,
  WeddingProfile,
  WeddingRole,
  WeddingSection,
  WeddingTemplate,
  WeddingVendor,
} from "./types.ts";
import { DEFAULT_SECTIONS } from "./types.ts";
import { getWeddingTemplate, templateSlugs } from "./templates.ts";

/** Fictional demonstration couple. No real person or private data is used. */
export const DEMO_PROFILE: WeddingProfile = {
  first: "Camille",
  second: "Gabriel",
  date: "2027-06-26",
  place: "Domaine du Mont Noir",
  address: "Mont Noir, Provence",
  photo: "/wedding/hero-camille-gabriel.jpg",
  story: "Nous nous sommes rencontrés dans un jardin, un après-midi de septembre. Desde lors, chaque lieu nous ressemble un peu plus.",
  dedication: "Nous vous invitons à partager une journée lente, dehors, avec les personnes qui comptent.",
  menu: "Tomates anciennes et huile d’olive\nVolaille rôtie, légumes du jardin\nFromages affinés\nFruits rouges",
  budget: 28000,
  tableSize: 8,
  fundGoal: 4000,
};

const guest = (
  id: string,
  name: string,
  count: number,
  confirmed: number,
  declined = 0,
  table = 1,
  status: WeddingGuest["status"] = "pending",
): WeddingGuest => ({
  id,
  name,
  email: "",
  count,
  confirmed,
  declined,
  meal: "Menu jardin",
  table,
  status,
  notes: "",
});

const vendor = (
  id: string,
  name: string,
  category: string,
  amount: number,
  status: string,
): WeddingVendor => ({ id, name, category, amount, status, contact: "", notes: "" });

export function createDemoWedding(): WeddingData {
  return {
    profile: { ...DEMO_PROFILE },
    template: "eternite",
    sections: DEFAULT_SECTIONS.map((section) => ({ ...section })),
    guests: [
      guest("martin", "Famille Martin", 8, 6, 1, 1, "confirmed"),
      guest("camille-amis", "Amis de Camille", 6, 4, 0, 2, "confirmed"),
      guest("gabriel-amis", "Amis de Gabriel", 5, 5, 0, 2, "confirmed"),
      guest("temoins", "Les témoins", 4, 4, 0, 1, "confirmed"),
      guest("reserve", "Invitations à attribuer", 6, 0, 0, 3),
    ],
    vendors: [
      vendor("traiteur", "Table du jardin", "Traiteur", 9800, "Confirmé"),
      vendor("photo", "Atelier Lumière", "Photographie", 2400, "Confirmé"),
      vendor("fleuriste", "Branche vive", "Fleurs", 1600, "En discussion"),
      vendor("musique", "Quartet Nord", "Musique", 1800, "Confirmé"),
      vendor("officiant", "Officiant", "Cérémonie", 450, "Confirmé"),
      vendor("lieu", "Mont Noir", "Lieu", 6200, "Confirmé"),
    ],
    tasks: [
      { id: "menu", title: "Arrêter le menu", due: "2027-03-12", role: "Mariés", done: true },
      { id: "programme", title: "Relire le programme", due: "2027-05-20", role: "Témoin", done: false },
      { id: "plan", title: "Valider le plan de table", due: "2027-06-10", role: "Mariés", done: false },
      { id: "signal", title: "Poser la signalétique", due: "2027-06-26", role: "Organisateur", done: false },
      { id: "playlist", title: "Confirmer les morceaux", due: "2027-06-01", role: "Témoin", done: false },
    ],
    documents: [
      { id: "d-invitation", title: "Faire-part", kind: "invitation", status: "Prêt", url: "" },
      { id: "d-site", title: "Site de mariage", kind: "site", status: "Brouillon", url: "" },
      { id: "d-menu", title: "Menu", kind: "menu", status: "À relire", url: "" },
      { id: "d-place", title: "Marque-places", kind: "place", status: "À composer", url: "" },
      { id: "d-signal", title: "Signalétique", kind: "signaletique", status: "À composer", url: "" },
      { id: "d-programme", title: "Programme", kind: "programme", status: "Brouillon", url: "" },
      { id: "d-tables", title: "Plan de table", kind: "tables", status: "À composer", url: "" },
      { id: "d-merci", title: "Remerciements", kind: "merci", status: "À écrire", url: "" },
      { id: "d-album", title: "Livre de mariage", kind: "album", status: "Idée", url: "" },
    ],
    events: [
      { id: "preparatifs", title: "Préparatifs", time: "10:00", duration: 90, place: "Maison", lane: "Coulisses", vendorId: "fleuriste" },
      { id: "accueil", title: "Accueil des proches", time: "14:30", duration: 40, place: "Allée", lane: "Accueil", vendorId: "" },
      { id: "ceremonie", title: "Cérémonie", time: "15:30", duration: 45, place: "Jardin", lane: "Célébration", vendorId: "officiant" },
      { id: "photos", title: "Photographies", time: "15:40", duration: 50, place: "Verger", lane: "Coulisses", vendorId: "photo" },
      { id: "vin", title: "Vin d’honneur", time: "16:30", duration: 90, place: "Terrasse", lane: "Réception", vendorId: "traiteur" },
      { id: "diner", title: "Dîner", time: "19:30", duration: 120, place: "Orangerie", lane: "Réception", vendorId: "traiteur" },
      { id: "bal", title: "Ouverture du bal", time: "22:00", duration: 150, place: "Orangerie", lane: "Fête", vendorId: "musique" },
      { id: "fin", title: "Dernière danse", time: "00:30", duration: 30, place: "Orangerie", lane: "Fête", vendorId: "musique" },
    ],
    souvenirs: [
      { id: "s1", title: "Le premier dimanche", note: "Un déjeuner trop long, et la certitude que l’on resterait.", image: "/wedding/gallery-terrace.jpg" },
      { id: "s2", title: "Mont Noir, l’hiver", note: "Le lieu choisi sans liste, parce que le silence nous allait.", image: "/wedding/gallery-reception.jpg" },
    ],
  };
}

export function createBlankWedding(template = "eternite"): WeddingData {
  const data = createDemoWedding();
  return {
    ...data,
    profile: {
      ...DEMO_PROFILE,
      first: "",
      second: "",
      date: "2027-06-26",
      place: "",
      address: "",
      photo: "",
      story: "",
      dedication: "Nous vous invitons à partager cette journée avec nous.",
      menu: "",
      budget: 0,
      tableSize: 8,
      fundGoal: 0,
    },
    template,
    guests: [],
    vendors: [],
    tasks: [],
    documents: data.documents.map((document) => ({ ...document, status: "Brouillon" })),
    events: [],
    souvenirs: [],
  };
}

export function cloneWedding(data: WeddingData): WeddingData {
  return JSON.parse(JSON.stringify(data)) as WeddingData;
}

export const coupleName = (profile: Pick<WeddingProfile, "first" | "second">): string =>
  [profile.first.trim(), profile.second.trim()].filter(Boolean).join(" & ") || "Nos prénoms";

export const formatDateFr = (value: string, short = false): string => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "Date à choisir";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: short ? "short" : "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
};

export const formatEuro = (value: number): string =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Number(value) || 0);

export function weddingCounts(data: WeddingData) {
  const invited = data.guests.reduce((sum, guest) => sum + Math.max(0, guest.count), 0);
  const confirmed = data.guests.reduce((sum, guest) => sum + Math.max(0, guest.confirmed), 0);
  const declined = data.guests.reduce((sum, guest) => sum + Math.max(0, guest.declined), 0);
  return { invited, confirmed, declined, pending: Math.max(0, invited - confirmed - declined) };
}

export function weddingBudget(data: WeddingData) {
  const committed = data.vendors.reduce((sum, vendor) => sum + Math.max(0, vendor.amount), 0);
  const confirmedGuests = weddingCounts(data).confirmed;
  const forecast = committed + confirmedGuests * 85;
  return { committed, forecast, remaining: Math.max(0, data.profile.budget - forecast) };
}

export function daysUntil(date: string, now = new Date()): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 0;
  const target = Date.parse(`${date}T00:00:00Z`);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}

export type SeatTable = { number: number; seats: string[]; guestIds: string[] };

/** Deterministic seating: confirmed guests fill their preferred table first. */
export function seatingPlan(data: WeddingData): SeatTable[] {
  const size = Math.max(2, Math.min(16, data.profile.tableSize || 8));
  const confirmed = data.guests.reduce((sum, guest) => sum + Math.max(0, guest.confirmed), 0);
  const tables: SeatTable[] = Array.from({ length: Math.max(1, Math.ceil(confirmed / size)) }, (_, index) => ({
    number: index + 1,
    seats: [],
    guestIds: [],
  }));
  for (const guest of data.guests) {
    for (let index = 0; index < Math.max(0, guest.confirmed); index += 1) {
      const preferred = tables[(Math.max(1, guest.table) - 1) % tables.length];
      const table = preferred.seats.length < size ? preferred : tables.find((row) => row.seats.length < size);
      if (table) {
        table.seats.push(`${guest.name}${guest.confirmed > 1 ? ` · ${index + 1}` : ""}`);
        table.guestIds.push(guest.id);
      }
    }
  }
  return tables;
}

export function sortedEvents(data: WeddingData) {
  return [...data.events].sort((a, b) => a.time.localeCompare(b.time));
}

export function visibleSections(sections: WeddingSection[]): WeddingSection[] {
  return sections.filter((section) => section.visible).sort((a, b) => a.order - b.order);
}

export function templateFor(data: WeddingData): WeddingTemplate {
  return getWeddingTemplate(data.template);
}

export function canEditRole(role: WeddingRole): boolean {
  return role === "couple" || role === "admin";
}

/** Return only the fields a verified role may receive from a private workspace. */
export function scopeWeddingData(data: WeddingData, role: WeddingRole, vendorId: string | null = null): WeddingData {
  if (canEditRole(role)) return cloneWedding(data);
  const scoped = createBlankWedding(data.template);
  if (role === "organizer") {
    // Operational coordination is visible, but contact details and memories are not.
    scoped.profile = { ...data.profile };
    scoped.guests = data.guests.map((guest) => ({ ...guest, email: "", notes: "" }));
    scoped.vendors = data.vendors.map((vendor) => ({ ...vendor, contact: "" }));
    scoped.tasks = data.tasks;
    scoped.documents = data.documents;
    scoped.events = data.events;
    return scoped;
  }
  scoped.profile = { ...data.profile, budget: 0, fundGoal: 0, menu: "" };
  if (role === "vendor") {
    scoped.vendors = data.vendors.filter((vendor) => vendor.id === vendorId);
    scoped.events = data.events.filter((event) => !event.vendorId || event.vendorId === vendorId);
    scoped.documents = data.documents.filter((document) =>
      (document.vendorId && document.vendorId === vendorId) ||
      (!document.vendorId && ["programme", "tables"].includes(document.kind)),
    );
    return scoped;
  }
  if (role === "witness") {
    scoped.events = data.events.filter((event) => event.lane !== "Coulisses");
    scoped.tasks = data.tasks.filter((task) => /témoin|organis/i.test(task.role));
    scoped.documents = data.documents.filter((document) => ["programme", "tables", "signaletique"].includes(document.kind));
    return scoped;
  }
  // Guests never receive a private workspace projection. Their personal invitation
  // has a separate, explicitly limited view in server.ts. In particular, do not
  // return the blank wedding's template checklist as though it were private data.
  const guestScoped = createBlankWedding(data.template);
  guestScoped.documents = [];
  return guestScoped;
}

export function canPublishRole(role: WeddingRole): boolean {
  return role === "couple" || role === "admin";
}

/** Keep imported/server data bounded and remove unexpected fields. */
export function normalizeWeddingData(value: unknown, fallback?: WeddingData): WeddingData {
  const base = fallback ? cloneWedding(fallback) : createBlankWedding();
  if (!value || typeof value !== "object") return base;
  const input = value as Partial<WeddingData>;
  const text = (inputValue: unknown, max: number, current: string): string =>
    typeof inputValue === "string" ? inputValue.replaceAll("\u0000", "").slice(0, max) : current;
  const number = (inputValue: unknown, max: number, current: number): number => {
    const parsed = Number(inputValue);
    return Number.isFinite(parsed) ? Math.max(0, Math.min(max, parsed)) : current;
  };
  const profile: Partial<WeddingProfile> = input.profile && typeof input.profile === "object" ? input.profile : {};
  const normalized: WeddingData = {
    ...base,
    profile: {
      first: text(profile.first, 80, base.profile.first),
      second: text(profile.second, 80, base.profile.second),
      date: /^\d{4}-\d{2}-\d{2}$/.test(text(profile.date, 10, base.profile.date)) ? text(profile.date, 10, base.profile.date) : base.profile.date,
      place: text(profile.place, 160, base.profile.place),
      address: text(profile.address, 240, base.profile.address),
      photo: text(profile.photo, 2_000_000, base.profile.photo),
      story: text(profile.story, 12000, base.profile.story),
      dedication: text(profile.dedication, 2000, base.profile.dedication),
      menu: text(profile.menu, 6000, base.profile.menu),
      budget: number(profile.budget, 100000000, base.profile.budget),
      tableSize: Math.round(number(profile.tableSize, 16, base.profile.tableSize)) || 8,
      fundGoal: number(profile.fundGoal, 100000000, base.profile.fundGoal),
    },
    accent: typeof input.accent === "string" && /^#[0-9a-f]{6}$/i.test(input.accent) ? input.accent : base.accent,
    template: templateSlugs.includes(text(input.template, 80, base.template)) ? text(input.template, 80, base.template) : base.template,
    sections: Array.isArray(input.sections)
      ? input.sections.slice(0, 30).map((section, index) => ({
          id: text(section?.id, 80, `section-${index}`),
          title: text(section?.title, 120, `Section ${index + 1}`),
          visible: section?.visible !== false,
          order: Math.round(number(section?.order, 30, index + 1)) || index + 1,
        }))
      : base.sections,
    guests: Array.isArray(input.guests)
      ? input.guests.slice(0, 500).map((row, index) => ({
          id: text(row?.id, 100, `guest-${index}`),
          name: text(row?.name, 160, `Invité ${index + 1}`),
          email: text(row?.email, 180, ""),
          count: Math.round(number(row?.count, 100, 1)) || 1,
          confirmed: Math.round(number(row?.confirmed, 100, 0)),
          declined: Math.round(number(row?.declined, 100, 0)),
          meal: text(row?.meal, 300, ""),
          table: Math.round(number(row?.table, 100, 1)) || 1,
          status: row?.status === "confirmed" || row?.status === "declined" ? row.status : "pending",
          notes: text(row?.notes, 2000, ""),
        }))
      : base.guests,
    vendors: Array.isArray(input.vendors)
      ? input.vendors.slice(0, 200).map((row, index) => ({
          id: text(row?.id, 100, `vendor-${index}`),
          name: text(row?.name, 160, `Prestataire ${index + 1}`),
          category: text(row?.category, 100, ""),
          amount: number(row?.amount, 100000000, 0),
          status: text(row?.status, 100, "À confirmer"),
          contact: text(row?.contact, 240, ""),
          notes: text(row?.notes, 4000, ""),
        }))
      : base.vendors,
    tasks: Array.isArray(input.tasks)
      ? input.tasks.slice(0, 300).map((row, index) => ({
          id: text(row?.id, 100, `task-${index}`),
          title: text(row?.title, 200, `Tâche ${index + 1}`),
          due: text(row?.due, 10, ""),
          role: text(row?.role, 100, ""),
          done: row?.done === true,
        }))
      : base.tasks,
    documents: Array.isArray(input.documents)
      ? input.documents.slice(0, 200).map((row, index) => ({
          id: text(row?.id, 100, `document-${index}`),
          title: text(row?.title, 180, `Document ${index + 1}`),
          kind: text(row?.kind, 80, "document"),
          status: text(row?.status, 100, "Brouillon"),
          url: text(row?.url, 2000, ""),
          vendorId: text(row?.vendorId, 100, "") || undefined,
        }))
      : base.documents,
    events: Array.isArray(input.events)
      ? input.events.slice(0, 200).map((row, index) => ({
          id: text(row?.id, 100, `event-${index}`),
          title: text(row?.title, 180, `Moment ${index + 1}`),
          time: /^\d{2}:\d{2}$/.test(text(row?.time, 5, "12:00")) ? text(row?.time, 5, "12:00") : "12:00",
          duration: Math.round(number(row?.duration, 1440, 60)) || 60,
          place: text(row?.place, 180, ""),
          lane: text(row?.lane, 100, ""),
          vendorId: text(row?.vendorId, 100, ""),
        }))
      : base.events,
    souvenirs: Array.isArray(input.souvenirs)
      ? input.souvenirs.slice(0, 200).map((row, index) => ({
          id: text(row?.id, 100, `souvenir-${index}`),
          title: text(row?.title, 180, `Souvenir ${index + 1}`),
          note: text(row?.note, 4000, ""),
          image: text(row?.image, 2_000_000, ""),
        }))
      : base.souvenirs,
  };
  return normalized;
}
