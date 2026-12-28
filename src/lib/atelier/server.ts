import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import {
  CATEGORIES,
  CONTENT_KEYS,
  IMAGE_KEYS,
  SIZES,
  STATES,
  type ContentKey,
} from "./constants";
import { ownerMiddleware } from "./guard";
import type {
  AtelierBundle,
  Contribution,
  JournalEntry,
  NavLink,
  Page,
  PageBlock,
  Project,
  ProjectContent,
  PublicSite,
  Section,
  Technology,
} from "./types";

const KEY_SET = new Set<string>(CONTENT_KEYS);
const CATEGORY_SET = new Set<string>(CATEGORIES);
const STATE_SET = new Set<string>(STATES);
const SIZE_SET = new Set<string>(SIZES);

function text(value: unknown, max: number): string {
  return String(value ?? "").replace(/\u0000/g, "").slice(0, max);
}

function cleanLink(value: string): string {
  if (!value) return "";
  return /^https:\/\/[^\s]+$/i.test(value) ? value : "";
}

function cleanMedia(value: string, label = "Image"): string {
  const v = value.trim();
  if (!v) return "";
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(v)) {
    if (v.length > 2_000_000) throw new Error(`${label} trop lourde. Compressez-la sous 1,5 Mo.`);
    return v.replace(/\s/g, "");
  }
  if (/^https:\/\/[^\s]+$/i.test(v) && v.length < 2000) return v;
  throw new Error(`${label} invalide. Utilisez un fichier image ou une URL https.`);
}

function asContent(value: unknown): ProjectContent {
  let raw = value;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  if (!raw || typeof raw !== "object") return {};
  const source = raw as Record<string, unknown>;
  const gallery = Array.isArray(source.gallery)
    ? source.gallery.map((item) => text(item, 2_000_000)).filter(Boolean).slice(0, 24)
    : [];
  return {
    context: text(source.context, 8000),
    process: text(source.process, 8000),
    mechanism: text(source.mechanism, 8000),
    limits: text(source.limits, 8000),
    next: text(source.next, 8000),
    skills: text(source.skills, 4000),
    link: cleanLink(text(source.link, 2000)),
    video: cleanLink(text(source.video, 2000)),
    gallery,
    submitted_by: text(source.submitted_by, 120),
    submitted_email: text(source.submitted_email, 180),
    vision: text(source.vision, 8000),
    problématique: text(source.problématique, 8000),
    fonctionnalités: text(source.fonctionnalités, 8000),
    technologies: text(source.technologies, 8000),
    évolution: text(source.évolution, 8000),
    historique: text(source.historique, 8000),
    estimation: text(source.estimation, 8000),
    objectif: text(source.objectif, 8000),
    faq: text(source.faq, 8000),
    comparaison: text(source.comparaison, 8000),
    modalité: text(source.modalité, 120),
    entrée: text(source.entrée, 80),
  };
}

function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(String(value ?? ""));
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function slugify(value: string): string {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  return slug || "recherche";
}

type ProjectRow = {
  id: number;
  slug: string;
  title: string;
  category: string;
  year: string;
  status: string;
  image_url: string;
  description: string;
  content: unknown;
  size: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

function projectFrom(row: ProjectRow): Project {
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    category: row.category,
    year: row.year,
    status: row.status,
    image_url: row.image_url ?? "",
    description: row.description ?? "",
    content: asContent(row.content),
    size: row.size,
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    sort_order: Number(row.sort_order),
  };
}

type JournalRow = {
  id: number;
  title: string;
  body: string;
  image_url: string;
  created_at: unknown;
  project_id: number | null;
  published: boolean;
};

function journalFrom(row: JournalRow): JournalEntry {
  return {
    id: Number(row.id),
    title: row.title,
    body: row.body ?? "",
    image_url: row.image_url ?? "",
    created_at: iso(row.created_at),
    project_id: row.project_id == null ? null : Number(row.project_id),
    published: Boolean(row.published),
  };
}

async function readContent(): Promise<Record<string, string>> {
  const sql = await getSql();
  const rows = await sql<{ key: string; value: string }>`select key, value from site_content`;
  const content: Record<string, string> = {};
  for (const key of CONTENT_KEYS) content[key] = "";
  for (const row of rows) if (KEY_SET.has(row.key)) content[row.key] = row.value ?? "";
  return content;
}

async function readProjects(publishedOnly: boolean): Promise<Project[]> {
  const sql = await getSql();
  const rows = publishedOnly
    ? await sql<ProjectRow>`select * from projects where published = true order by sort_order asc, id asc`
    : await sql<ProjectRow>`select * from projects order by sort_order asc, id asc`;
  return rows.map(projectFrom);
}

async function readJournal(publishedOnly: boolean): Promise<JournalEntry[]> {
  const sql = await getSql();
  const rows = publishedOnly
    ? await sql<JournalRow>`select * from journal where published = true order by created_at desc, id desc`
    : await sql<JournalRow>`select * from journal order by created_at desc, id desc`;
  return rows.map(journalFrom);
}

// — Technologies AIME (§7) —
type TechnologyRow = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  color: string;
  principle: string;
  utility: string;
  mechanism: string;
  applications: unknown;
  limits: string;
  demo: string;
  development_state: string;
  sort_order: number;
  published: boolean;
};

function technologyFrom(row: TechnologyRow): Technology {
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    tagline: row.tagline ?? "",
    category: row.category ?? "Moteur",
    color: row.color ?? "#61E9C8",
    principle: row.principle ?? "",
    utility: row.utility ?? "",
    mechanism: row.mechanism ?? "",
    applications: Array.isArray(row.applications)
      ? row.applications.map((item) => text(item, 180)).filter(Boolean)
      : [],
    limits: row.limits ?? "",
    demo: row.demo ?? "",
    development_state: row.development_state ?? "Recherche",
    sort_order: Number(row.sort_order),
    published: Boolean(row.published),
  };
}

async function readTechnologies(publishedOnly: boolean): Promise<Technology[]> {
  const sql = await getSql();
  const rows = publishedOnly
    ? await sql<TechnologyRow>`select * from technologies where published = true order by sort_order asc, id asc`
    : await sql<TechnologyRow>`select * from technologies order by sort_order asc, id asc`;
  return rows.map(technologyFrom);
}

// — Navigation (§3) —
type NavRow = {
  id: number;
  label: string;
  href: string;
  group_name: string;
  mega_key: string | null;
  kind: string;
  external: boolean;
  enabled: boolean;
  sort_order: number;
};

function navFrom(row: NavRow): NavLink {
  return {
    id: Number(row.id),
    label: row.label,
    href: row.href,
    group_name: row.group_name ?? "Principal",
    mega_key: row.mega_key ?? null,
    kind: row.kind ?? "link",
    external: Boolean(row.external),
    enabled: Boolean(row.enabled),
    sort_order: Number(row.sort_order),
  };
}

async function readNav(publishedOnly: boolean): Promise<NavLink[]> {
  const sql = await getSql();
  const rows = publishedOnly
    ? await sql<NavRow>`select * from nav_links where enabled = true order by sort_order asc, id asc`
    : await sql<NavRow>`select * from nav_links order by sort_order asc, id asc`;
  return rows.map(navFrom);
}

// — Homepage sections (§4) —
type SectionRow = {
  id: number;
  key: string;
  title: string;
  enabled: boolean;
  sort_order: number;
};

function sectionFrom(row: SectionRow): Section {
  return {
    id: Number(row.id),
    key: row.key,
    title: row.title ?? "",
    enabled: Boolean(row.enabled),
    sort_order: Number(row.sort_order),
  };
}

async function readSections(publishedOnly: boolean): Promise<Section[]> {
  const sql = await getSql();
  const rows = publishedOnly
    ? await sql<SectionRow>`select * from sections where enabled = true order by sort_order asc, id asc`
    : await sql<SectionRow>`select * from sections order by sort_order asc, id asc`;
  return rows.map(sectionFrom);
}

// — Admin-managed pages (§6) —
type PageRow = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  layout: string;
  blocks: unknown;
  published: boolean;
  sort_order: number;
};

function pageFrom(row: PageRow): Page {
  let blocks: PageBlock[] = [];
  if (typeof row.blocks === "string") {
    try {
      const parsed = JSON.parse(row.blocks);
      if (Array.isArray(parsed)) blocks = parsed.slice(0, 80) as PageBlock[];
    } catch {
      blocks = [];
    }
  } else if (Array.isArray(row.blocks)) {
    blocks = row.blocks.slice(0, 80) as PageBlock[];
  }
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? "",
    layout: row.layout ?? "standard",
    blocks,
    published: Boolean(row.published),
    sort_order: Number(row.sort_order),
  };
}

async function readPages(publishedOnly: boolean): Promise<Page[]> {
  const sql = await getSql();
  const rows = publishedOnly
    ? await sql<PageRow>`select * from pages where published = true order by sort_order asc, id asc`
    : await sql<PageRow>`select * from pages order by sort_order asc, id asc`;
  return rows.map(pageFrom);
}

async function uniqueSlug(base: string, ignoreId?: number): Promise<string> {
  const sql = await getSql();
  let slug = slugify(base);
  const root = slug;
  let n = 2;
  for (;;) {
    const rows = await sql<{ id: number }>`select id from projects where slug = ${slug} limit 1`;
    if (!rows.length || (ignoreId != null && Number(rows[0].id) === ignoreId)) return slug;
    slug = `${root}-${n++}`;
  }
}

export const getPublicSite = createServerFn({ method: "GET" }).handler(async (): Promise<PublicSite> => {
  const [projects, journal, content, technologies, nav, sections] = await Promise.all([
    readProjects(true),
    readJournal(true),
    readContent(),
    readTechnologies(true),
    readNav(true),
    readSections(true),
  ]);
  return { projects, journal, content, technologies, nav, sections };
});

export const getProjectBySlug = createServerFn({ method: "GET" })
  .validator((slug: string) => text(slug, 80))
  .handler(async ({ data: slug }): Promise<Project | null> => {
    const sql = await getSql();
    const rows = await sql<ProjectRow>`select * from projects where slug = ${slug} and published = true limit 1`;
    return rows[0] ? projectFrom(rows[0]) : null;
  });

export const getAtelierBundle = createServerFn({ method: "GET" })
  .middleware([ownerMiddleware])
  .handler(async (): Promise<AtelierBundle> => {
    const sql = await getSql();
    const [projects, journal, content, contributionRows, technologies, nav, sections, pages] = await Promise.all([
      readProjects(false),
      readJournal(false),
      readContent(),
      sql<{
        id: number;
        name: string;
        email: string;
        skill: string;
        project: string;
        message: string;
        read: boolean;
        created_at: unknown;
      }>`select id, name, email, skill, project, message, read, created_at from contributions order by created_at desc, id desc`,
      readTechnologies(false),
      readNav(false),
      readSections(false),
      readPages(false),
    ]);
    const contributions: Contribution[] = contributionRows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      email: row.email,
      skill: row.skill ?? "",
      project: row.project ?? "",
      message: row.message,
      read: Boolean(row.read),
      created_at: iso(row.created_at),
    }));
    return { projects, journal, content, contributions, technologies, nav, sections, pages };
  });

export const saveContents = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((entries: { key: string; value: string }[]) => {
    if (!Array.isArray(entries) || entries.length === 0 || entries.length > CONTENT_KEYS.length) {
      throw new Error("Rien à enregistrer.");
    }
    return entries.map((entry) => ({ key: text(entry?.key, 80), value: String(entry?.value ?? "") }));
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    for (const entry of data) {
      if (!KEY_SET.has(entry.key)) throw new Error("Bloc de texte inconnu.");
      const key = entry.key as ContentKey;
      const value = IMAGE_KEYS.has(key) ? cleanMedia(entry.value) : text(entry.value, 20000);
      await sql`
        insert into site_content (key, value) values (${key}, ${value})
        on conflict (key) do update set value = excluded.value
      `;
    }
    return readContent();
  });

type ProjectInput = {
  id?: number;
  title?: string;
  slug?: string;
  category?: string;
  year?: string;
  status?: string;
  image_url?: string;
  description?: string;
  content?: ProjectContent;
  size?: string;
  featured?: boolean;
  published?: boolean;
};

export const saveProject = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((input: ProjectInput) => input ?? {})
  .handler(async ({ data }) => {
    const title = text(data.title, 180).trim();
    if (!title) throw new Error("Le titre est requis.");
    const category = CATEGORY_SET.has(String(data.category)) ? String(data.category) : "Expérimentations";
    const status = STATE_SET.has(String(data.status)) ? String(data.status) : "Hypothèse";
    const size = SIZE_SET.has(String(data.size)) ? String(data.size) : "square";
    const year = text(data.year, 8).trim() || String(new Date().getFullYear());
    const description = text(data.description, 4000);
    const image = cleanMedia(text(data.image_url, 2_000_000));
    const content = asContent(data.content);
    for (const url of content.gallery ?? []) cleanMedia(url, "Galerie");
    const featured = Boolean(data.featured);
    const published = Boolean(data.published);
    const sql = await getSql();
    const id = Number(data.id);
    if (Number.isInteger(id) && id > 0) {
      const slug = await uniqueSlug(text(data.slug, 80) || title, id);
      const rows = await sql<ProjectRow>`
        update projects set
          slug = ${slug}, title = ${title}, category = ${category}, year = ${year}, status = ${status},
          image_url = ${image}, description = ${description}, content = ${JSON.stringify(content)}::jsonb,
          size = ${size}, featured = ${featured}, published = ${published}
        where id = ${id}
        returning *
      `;
      if (!rows[0]) throw new Error("Projet introuvable.");
      return projectFrom(rows[0]);
    }
    const slug = await uniqueSlug(text(data.slug, 80) || title);
    const orderRows = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from projects`;
    const rows = await sql<ProjectRow>`
      insert into projects (slug, title, category, year, status, image_url, description, content, size, featured, published, sort_order)
      values (${slug}, ${title}, ${category}, ${year}, ${status}, ${image}, ${description}, ${JSON.stringify(content)}::jsonb, ${size}, ${featured}, ${published}, ${Number(orderRows[0]?.next ?? 1)})
      returning *
    `;
    return projectFrom(rows[0]);
  });

export const deleteProject = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((id: number) => {
    const n = Number(id);
    if (!Number.isInteger(n) || n <= 0) throw new Error("Identifiant invalide.");
    return n;
  })
  .handler(async ({ data: id }) => {
    const sql = await getSql();
    await sql`update journal set project_id = null where project_id = ${id}`;
    await sql`delete from projects where id = ${id}`;
    return { ok: true as const };
  });

export const reorderProjects = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((ids: number[]) => {
    if (!Array.isArray(ids) || ids.length > 200) throw new Error("Ordre invalide.");
    return ids.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);
  })
  .handler(async ({ data: ids }) => {
    const sql = await getSql();
    for (let i = 0; i < ids.length; i += 1) await sql`update projects set sort_order = ${i + 1} where id = ${ids[i]}`;
    return { ok: true as const };
  });

type JournalInput = {
  id?: number;
  title?: string;
  body?: string;
  image_url?: string;
  project_id?: number | null;
  published?: boolean;
};

export const saveJournal = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((input: JournalInput) => input ?? {})
  .handler(async ({ data }) => {
    const title = text(data.title, 180).trim();
    const body = text(data.body, 20000).trim();
    if (!title || !body) throw new Error("Titre et note sont requis.");
    const image = cleanMedia(text(data.image_url, 2_000_000));
    const published = Boolean(data.published);
    const projectId = Number(data.project_id);
    const linked = Number.isInteger(projectId) && projectId > 0 ? projectId : null;
    const sql = await getSql();
    const id = Number(data.id);
    if (Number.isInteger(id) && id > 0) {
      const rows = await sql<JournalRow>`
        update journal set title = ${title}, body = ${body}, image_url = ${image}, project_id = ${linked}, published = ${published}
        where id = ${id} returning *
      `;
      if (!rows[0]) throw new Error("Note introuvable.");
      return journalFrom(rows[0]);
    }
    const rows = await sql<JournalRow>`
      insert into journal (title, body, image_url, project_id, published)
      values (${title}, ${body}, ${image}, ${linked}, ${published})
      returning *
    `;
    return journalFrom(rows[0]);
  });

export const deleteJournal = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((id: number) => {
    const n = Number(id);
    if (!Number.isInteger(n) || n <= 0) throw new Error("Identifiant invalide.");
    return n;
  })
  .handler(async ({ data: id }) => {
    const sql = await getSql();
    await sql`delete from journal where id = ${id}`;
    return { ok: true as const };
  });

export const submitPublicProject = createServerFn({ method: "POST" })
  .validator((input: {
    name?: string;
    email?: string;
    title?: string;
    category?: string;
    year?: string;
    description?: string;
    image_url?: string;
    video?: string;
  }) => input ?? {})
  .handler(async ({ data }) => {
    const name = text(data.name, 120).trim();
    const email = text(data.email, 180).trim().toLowerCase();
    const title = text(data.title, 180).trim();
    if (name.length < 2) throw new Error("Indiquez votre nom.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Adresse e-mail invalide.");
    if (title.length < 3) throw new Error("Le titre du projet est requis.");
    const category = CATEGORY_SET.has(String(data.category)) ? String(data.category) : "Expérimentations";
    const year = text(data.year, 8).trim() || String(new Date().getFullYear());
    const description = text(data.description, 4000).trim();
    let image = "";
    try {
      image = cleanMedia(text(data.image_url, 2_000_000));
    } catch {
      image = "";
    }
    const video = cleanLink(text(data.video, 2000));
    const content: ProjectContent = {
      submitted_by: name,
      submitted_email: email,
      video: video || undefined,
    };
    const sql = await getSql();
    const slug = await uniqueSlug(title);
    const orderRows = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from projects`;
    await sql`
      insert into projects (slug, title, category, year, status, image_url, description, content, size, featured, published, sort_order)
      values (${slug}, ${title}, ${category}, ${year}, ${"Proposition"}, ${image}, ${description}, ${JSON.stringify(content)}::jsonb, ${"square"}, false, false, ${Number(orderRows[0]?.next ?? 1)})
    `;
    return { ok: true as const };
  });

export const sendContribution = createServerFn({ method: "POST" })
  .validator((input: { name?: string; email?: string; skill?: string; project?: string; message?: string; consent?: boolean }) => input ?? {})
  .handler(async ({ data }) => {
    const name = text(data.name, 120).trim();
    const email = text(data.email, 180).trim().toLowerCase();
    const skill = text(data.skill, 160).trim();
    const project = text(data.project, 180).trim();
    const message = text(data.message, 4000).trim();
    if (name.length < 2) throw new Error("Indiquez votre nom.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Adresse e-mail invalide.");
    if (message.length < 10) throw new Error("Le message est trop court.");
    if (data.consent !== true) throw new Error("Le consentement est requis.");
    const sql = await getSql();
    await sql`
      insert into contributions (name, email, skill, project, message, consent, private, read)
      values (${name}, ${email}, ${skill}, ${project}, ${message}, true, true, false)
    `;
    return { ok: true as const };
  });

export const setContributionRead = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((input: { id?: number; read?: boolean }) => ({ id: Number(input?.id), read: Boolean(input?.read) }))
  .handler(async ({ data }) => {
    if (!Number.isInteger(data.id) || data.id <= 0) throw new Error("Identifiant invalide.");
    const sql = await getSql();
    await sql`update contributions set read = ${data.read} where id = ${data.id}`;
    return { ok: true as const };
  });

export const deleteContribution = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((id: number) => {
    const n = Number(id);
    if (!Number.isInteger(n) || n <= 0) throw new Error("Identifiant invalide.");
    return n;
  })
  .handler(async ({ data: id }) => {
    const sql = await getSql();
    await sql`delete from contributions where id = ${id}`;
    return { ok: true as const };
  });

type ImportPayload = {
  projects?: unknown[];
  journal?: unknown[];
  site_content?: unknown[];
  technologies?: unknown[];
  nav_links?: unknown[];
  sections?: unknown[];
  pages?: unknown[];
};

export const importArchive = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((payload: ImportPayload) => {
    if (!payload || typeof payload !== "object") throw new Error("Fichier de sauvegarde invalide.");
    return payload;
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const imported = { projects: 0, journal: 0, site_content: 0, technologies: 0, nav: 0, sections: 0, pages: 0 };
    if (Array.isArray(data.site_content)) {
      for (const row of data.site_content) {
        const item = row as { key?: string; value?: string };
        const key = text(item?.key, 80);
        if (!KEY_SET.has(key)) continue;
        const typed = key as ContentKey;
        const value = IMAGE_KEYS.has(typed) ? cleanMedia(String(item?.value ?? "")) : text(item?.value, 20000);
        await sql`
          insert into site_content (key, value) values (${typed}, ${value})
          on conflict (key) do update set value = excluded.value
        `;
        imported.site_content += 1;
      }
    }
    if (Array.isArray(data.projects)) {
      for (const row of data.projects.slice(0, 200)) {
        const item = row as ProjectInput;
        const title = text(item?.title, 180).trim();
        if (!title) continue;
        const category = CATEGORY_SET.has(String(item.category)) ? String(item.category) : "Expérimentations";
        const status = STATE_SET.has(String(item.status)) ? String(item.status) : "Hypothèse";
        const size = SIZE_SET.has(String(item.size)) ? String(item.size) : "square";
        const year = text(item.year, 8).trim() || String(new Date().getFullYear());
        const description = text(item.description, 4000);
        let image = "";
        try {
          image = cleanMedia(text(item.image_url, 2_000_000));
        } catch {
          image = "";
        }
        const content = asContent(item.content);
        content.gallery = (content.gallery ?? []).filter((url) => {
          try {
            cleanMedia(url, "Galerie");
            return true;
          } catch {
            return false;
          }
        });
        const wanted = slugify(text(item.slug, 80) || title);
        const existing = await sql<{ id: number }>`select id from projects where slug = ${wanted} limit 1`;
        if (existing[0]) {
          await sql`
            update projects set
              title = ${title}, category = ${category}, year = ${year}, status = ${status},
              image_url = ${image}, description = ${description}, content = ${JSON.stringify(content)}::jsonb,
              size = ${size}, featured = ${Boolean(item.featured)}, published = ${Boolean(item.published)}
            where id = ${existing[0].id}
          `;
        } else {
          const slug = await uniqueSlug(wanted);
          const orderRows = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from projects`;
          await sql`
            insert into projects (slug, title, category, year, status, image_url, description, content, size, featured, published, sort_order)
            values (${slug}, ${title}, ${category}, ${year}, ${status}, ${image}, ${description}, ${JSON.stringify(content)}::jsonb, ${size}, ${Boolean(item.featured)}, ${Boolean(item.published)}, ${Number(orderRows[0]?.next ?? 1)})
          `;
        }
        imported.projects += 1;
      }
    }
    if (Array.isArray(data.journal)) {
      for (const row of data.journal.slice(0, 400)) {
        const item = row as { title?: string; body?: string; image_url?: string; published?: boolean; created_at?: string };
        const title = text(item?.title, 180).trim();
        const body = text(item?.body, 20000).trim();
        if (!title || !body) continue;
        const created = iso(item.created_at);
        const dup = await sql<{ id: number }>`select id from journal where title = ${title} and created_at = ${created}::timestamptz limit 1`;
        if (dup.length) continue;
        let image = "";
        try {
          image = cleanMedia(text(item.image_url, 2_000_000));
        } catch {
          image = "";
        }
        await sql`
          insert into journal (title, body, image_url, published, created_at)
          values (${title}, ${body}, ${image}, ${Boolean(item.published)}, ${created}::timestamptz)
        `;
        imported.journal += 1;
      }
    }
    if (Array.isArray(data.technologies)) {
      for (const row of data.technologies.slice(0, 100)) {
        const item = row as TechnologyInput;
        const name = text(item?.name, 120).trim();
        if (!name) continue;
        const wanted = slugify(text(item.slug, 80) || name);
        const existing = await sql<{ id: number }>`select id from technologies where slug = ${wanted} limit 1`;
        const fields = {
          name,
          tagline: text(item.tagline, 300),
          category: text(item.category, 80) || "Moteur",
          color: cleanColor(text(item.color, 12)),
          principle: text(item.principle, 8000),
          utility: text(item.utility, 8000),
          mechanism: text(item.mechanism, 8000),
          applications: Array.isArray(item.applications)
            ? item.applications.map((a) => text(a, 180)).filter(Boolean).slice(0, 24)
            : [],
          limits: text(item.limits, 8000),
          demo: cleanLink(text(item.demo, 2000)),
          development_state: text(item.development_state, 40) || "Recherche",
          published: Boolean(item.published),
        };
        if (existing[0]) {
          await sql`
            update technologies set name = ${fields.name}, tagline = ${fields.tagline}, category = ${fields.category},
              color = ${fields.color}, principle = ${fields.principle}, utility = ${fields.utility},
              mechanism = ${fields.mechanism}, applications = ${JSON.stringify(fields.applications)}::jsonb,
              limits = ${fields.limits}, demo = ${fields.demo}, development_state = ${fields.development_state},
              published = ${fields.published}
            where id = ${existing[0].id}
          `;
        } else {
          const orderRows = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from technologies`;
          await sql`
            insert into technologies (slug, name, tagline, category, color, principle, utility, mechanism, applications, limits, demo, development_state, sort_order, published)
            values (${wanted}, ${fields.name}, ${fields.tagline}, ${fields.category}, ${fields.color}, ${fields.principle}, ${fields.utility}, ${fields.mechanism}, ${JSON.stringify(fields.applications)}::jsonb, ${fields.limits}, ${fields.demo}, ${fields.development_state}, ${Number(orderRows[0]?.next ?? 1)}, ${fields.published})
          `;
        }
        imported.technologies += 1;
      }
    }
    if (Array.isArray(data.nav_links)) {
      for (const row of data.nav_links.slice(0, 100)) {
        const item = row as NavInput;
        const label = text(item?.label, 120).trim();
        const href = text(item?.href, 200).trim();
        if (!label || !href) continue;
        await sql`
          insert into nav_links (label, href, group_name, mega_key, kind, external, enabled, sort_order)
          values (${label}, ${href}, ${text(item.group_name, 80) || "Principal"}, ${text(item.mega_key, 80) || null}, ${text(item.kind, 40) || "link"}, ${Boolean(item.external)}, ${item.enabled !== false}, ${Number(item.sort_order ?? 0)})
          on conflict do nothing
        `;
        imported.nav += 1;
      }
    }
    if (Array.isArray(data.sections)) {
      for (const row of data.sections.slice(0, 40)) {
        const item = row as { key?: string; title?: string; enabled?: boolean; sort_order?: number };
        const key = text(item?.key, 80);
        if (!key) continue;
        await sql`
          insert into sections (key, title, enabled, sort_order)
          values (${key}, ${text(item.title, 200)}, ${item.enabled !== false}, ${Number(item.sort_order ?? 0)})
          on conflict (key) do update set title = excluded.title, enabled = excluded.enabled, sort_order = excluded.sort_order
        `;
        imported.sections += 1;
      }
    }
    if (Array.isArray(data.pages)) {
      for (const row of data.pages.slice(0, 100)) {
        const item = row as { id?: number; slug?: string; title?: string; subtitle?: string; layout?: string; blocks?: unknown; published?: boolean };
        const title = text(item?.title, 200).trim();
        if (!title) continue;
        const wanted = slugify(text(item.slug, 80) || title);
        const existing = await sql<{ id: number }>`select id from pages where slug = ${wanted} limit 1`;
        const fields = {
          title,
          subtitle: text(item.subtitle, 8000),
          layout: text(item.layout, 40) || "standard",
          blocks: cleanBlocks(item.blocks),
          published: Boolean(item.published),
        };
        if (existing[0]) {
          await sql`
            update pages set title = ${fields.title}, subtitle = ${fields.subtitle}, layout = ${fields.layout},
              blocks = ${JSON.stringify(fields.blocks)}::jsonb, published = ${fields.published}, updated_at = now()
            where id = ${existing[0].id}
          `;
        } else {
          const orderRows = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from pages`;
          await sql`
            insert into pages (slug, title, subtitle, layout, blocks, published, sort_order)
            values (${wanted}, ${fields.title}, ${fields.subtitle}, ${fields.layout}, ${JSON.stringify(fields.blocks)}::jsonb, ${fields.published}, ${Number(orderRows[0]?.next ?? 1)})
          `;
        }
        imported.pages += 1;
      }
    }
    return { ok: true as const, imported };
  });

export const exportArchive = createServerFn({ method: "GET" })
  .middleware([ownerMiddleware])
  .handler(async () => {
    const [projects, journal, content, technologies, nav, sections, pages] = await Promise.all([
      readProjects(false),
      readJournal(false),
      readContent(),
      readTechnologies(false),
      readNav(false),
      readSections(false),
      readPages(false),
    ]);
    return {
      projects,
      journal,
      site_content: Object.entries(content).map(([key, value]) => ({ key, value })),
      technologies,
      nav_links: nav,
      sections,
      pages,
      exported_at: new Date().toISOString(),
    };
  });

// ── Technologies AIME (§7) ─────────────────────────────────────────────────
type TechnologyInput = {
  id?: number;
  slug?: string;
  name?: string;
  tagline?: string;
  category?: string;
  color?: string;
  principle?: string;
  utility?: string;
  mechanism?: string;
  applications?: string[];
  limits?: string;
  demo?: string;
  development_state?: string;
  published?: boolean;
};

function cleanColor(value: string): string {
  const v = value.trim();
  return /^#[0-9a-f]{6}$/i.test(v) ? v : "#61E9C8";
}

export const saveTechnology = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((input: TechnologyInput) => input ?? {})
  .handler(async ({ data }) => {
    const name = text(data.name, 120).trim();
    if (!name) throw new Error("Le nom est requis.");
    const slug = slugify(text(data.slug, 80) || name);
    const sql = await getSql();
    const id = Number(data.id);
    const fields = {
      name,
      tagline: text(data.tagline, 300),
      category: text(data.category, 80) || "Moteur",
      color: cleanColor(text(data.color, 12)),
      principle: text(data.principle, 8000),
      utility: text(data.utility, 8000),
      mechanism: text(data.mechanism, 8000),
      applications: Array.isArray(data.applications)
        ? data.applications.map((a) => text(a, 180)).filter(Boolean).slice(0, 24)
        : [],
      limits: text(data.limits, 8000),
      demo: cleanLink(text(data.demo, 2000)),
      development_state: text(data.development_state, 40) || "Recherche",
      published: Boolean(data.published),
    };
    if (Number.isInteger(id) && id > 0) {
      const rows = await sql<TechnologyRow>`
        update technologies set
          slug = ${slug}, name = ${name}, tagline = ${fields.tagline}, category = ${fields.category},
          color = ${fields.color}, principle = ${fields.principle}, utility = ${fields.utility},
          mechanism = ${fields.mechanism}, applications = ${JSON.stringify(fields.applications)}::jsonb,
          limits = ${fields.limits}, demo = ${fields.demo}, development_state = ${fields.development_state},
          published = ${fields.published}
        where id = ${id}
        returning *
      `;
      if (!rows[0]) throw new Error("Technologie introuvable.");
      return technologyFrom(rows[0]);
    }
    const orderRows = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from technologies`;
    const rows = await sql<TechnologyRow>`
      insert into technologies (slug, name, tagline, category, color, principle, utility, mechanism, applications, limits, demo, development_state, sort_order, published)
      values (${slug}, ${name}, ${fields.tagline}, ${fields.category}, ${fields.color}, ${fields.principle}, ${fields.utility}, ${fields.mechanism}, ${JSON.stringify(fields.applications)}::jsonb, ${fields.limits}, ${fields.demo}, ${fields.development_state}, ${Number(orderRows[0]?.next ?? 1)}, ${fields.published})
      returning *
    `;
    return technologyFrom(rows[0]);
  });

export const deleteTechnology = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((id: number) => {
    const n = Number(id);
    if (!Number.isInteger(n) || n <= 0) throw new Error("Identifiant invalide.");
    return n;
  })
  .handler(async ({ data: id }) => {
    const sql = await getSql();
    await sql`delete from technologies where id = ${id}`;
    return { ok: true as const };
  });

export const reorderTechnologies = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((ids: number[]) => {
    if (!Array.isArray(ids) || ids.length > 200) throw new Error("Ordre invalide.");
    return ids.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);
  })
  .handler(async ({ data: ids }) => {
    const sql = await getSql();
    for (let i = 0; i < ids.length; i += 1) await sql`update technologies set sort_order = ${i + 1} where id = ${ids[i]}`;
    return { ok: true as const };
  });

// ── Navigation (§3) ─────────────────────────────────────────────────────────
type NavInput = {
  id?: number;
  label?: string;
  href?: string;
  group_name?: string;
  mega_key?: string | null;
  kind?: string;
  external?: boolean;
  enabled?: boolean;
  sort_order?: number;
};

export const saveNavLink = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((input: NavInput) => input ?? {})
  .handler(async ({ data }) => {
    const label = text(data.label, 120).trim();
    const href = text(data.href, 200).trim();
    if (!label || !href) throw new Error("Libellé et destination sont requis.");
    const sql = await getSql();
    const id = Number(data.id);
    const fields = {
      label,
      href,
      group_name: text(data.group_name, 80) || "Principal",
      mega_key: text(data.mega_key, 80) || null,
      kind: text(data.kind, 40) || "link",
      external: Boolean(data.external),
      enabled: data.enabled === false ? false : true,
    };
    if (Number.isInteger(id) && id > 0) {
      const rows = await sql<NavRow>`
        update nav_links set label = ${fields.label}, href = ${fields.href}, group_name = ${fields.group_name},
          mega_key = ${fields.mega_key}, kind = ${fields.kind}, external = ${fields.external}, enabled = ${fields.enabled}
        where id = ${id} returning *
      `;
      if (!rows[0]) throw new Error("Lien introuvable.");
      return navFrom(rows[0]);
    }
    const orderRows = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from nav_links`;
    const rows = await sql<NavRow>`
      insert into nav_links (label, href, group_name, mega_key, kind, external, enabled, sort_order)
      values (${fields.label}, ${fields.href}, ${fields.group_name}, ${fields.mega_key}, ${fields.kind}, ${fields.external}, ${fields.enabled}, ${Number(orderRows[0]?.next ?? 1)})
      returning *
    `;
    return navFrom(rows[0]);
  });

export const deleteNavLink = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((id: number) => {
    const n = Number(id);
    if (!Number.isInteger(n) || n <= 0) throw new Error("Identifiant invalide.");
    return n;
  })
  .handler(async ({ data: id }) => {
    const sql = await getSql();
    await sql`delete from nav_links where id = ${id}`;
    return { ok: true as const };
  });

export const reorderNavLinks = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((ids: number[]) => {
    if (!Array.isArray(ids) || ids.length > 200) throw new Error("Ordre invalide.");
    return ids.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);
  })
  .handler(async ({ data: ids }) => {
    const sql = await getSql();
    for (let i = 0; i < ids.length; i += 1) await sql`update nav_links set sort_order = ${i + 1} where id = ${ids[i]}`;
    return { ok: true as const };
  });

// ── Homepage sections (§4) ─────────────────────────────────────────────────
export const setSectionEnabled = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((input: { key?: string; enabled?: boolean }) => ({
    key: text(input?.key, 80),
    enabled: Boolean(input?.enabled),
  }))
  .handler(async ({ data }) => {
    if (!data.key) throw new Error("Section invalide.");
    const sql = await getSql();
    await sql`update sections set enabled = ${data.enabled} where key = ${data.key}`;
    return { ok: true as const };
  });

export const reorderSections = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((keys: string[]) => {
    if (!Array.isArray(keys) || keys.length > 40) throw new Error("Ordre invalide.");
    return keys.map((key) => text(key, 80)).filter(Boolean);
  })
  .handler(async ({ data: keys }) => {
    const sql = await getSql();
    for (let i = 0; i < keys.length; i += 1) await sql`update sections set sort_order = ${i + 1} where key = ${keys[i]}`;
    return { ok: true as const };
  });

// ── Admin-managed pages (§6) ──────────────────────────────────────────────
export const getPageBySlug = createServerFn({ method: "GET" })
  .validator((slug: string) => text(slug, 80))
  .handler(async ({ data: slug }): Promise<Page | null> => {
    const sql = await getSql();
    const rows = await sql<PageRow>`select * from pages where slug = ${slug} and published = true limit 1`;
    return rows[0] ? pageFrom(rows[0]) : null;
  });

function cleanBlocks(value: unknown): PageBlock[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((block): block is Record<string, unknown> => Boolean(block) && typeof block === "object")
    .slice(0, 80)
    .map((block) => {
      const items = Array.isArray(block.items) ? block.items.map((i) => text(i, 2000)).filter(Boolean).slice(0, 24) : undefined;
      return {
        type: text(block.type, 40) || "text",
        title: text(block.title, 200) || undefined,
        body: text(block.body, 8000) || undefined,
        image: cleanMediaOptional(text(block.image, 2_000_000)) || undefined,
        video: cleanLink(text(block.video, 2000)) || undefined,
        items,
        link: cleanLink(text(block.link, 2000)) || undefined,
      };
    })
    .filter((block) => block.type);
}

function cleanMediaOptional(value: string): string {
  const v = value.trim();
  if (!v) return "";
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(v)) return v.replace(/\s/g, "");
  if (/^https:\/\/[^\s]+$/i.test(v) && v.length < 2000) return v;
  return "";
}

export const savePage = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((input: { id?: number; slug?: string; title?: string; subtitle?: string; layout?: string; blocks?: unknown[]; published?: boolean }) => input ?? {})
  .handler(async ({ data }) => {
    const title = text(data.title, 200).trim();
    const slug = slugify(text(data.slug, 80) || title);
    if (!title) throw new Error("Le titre est requis.");
    const sql = await getSql();
    const id = Number(data.id);
    const fields = {
      slug,
      title,
      subtitle: text(data.subtitle, 8000),
      layout: text(data.layout, 40) || "standard",
      blocks: cleanBlocks(data.blocks),
      published: Boolean(data.published),
    };
    if (Number.isInteger(id) && id > 0) {
      const rows = await sql<PageRow>`
        update pages set slug = ${fields.slug}, title = ${fields.title}, subtitle = ${fields.subtitle},
          layout = ${fields.layout}, blocks = ${JSON.stringify(fields.blocks)}::jsonb, published = ${fields.published},
          updated_at = now()
        where id = ${id} returning *
      `;
      if (!rows[0]) throw new Error("Page introuvable.");
      return pageFrom(rows[0]);
    }
    const orderRows = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from pages`;
    const rows = await sql<PageRow>`
      insert into pages (slug, title, subtitle, layout, blocks, published, sort_order)
      values (${fields.slug}, ${fields.title}, ${fields.subtitle}, ${fields.layout}, ${JSON.stringify(fields.blocks)}::jsonb, ${fields.published}, ${Number(orderRows[0]?.next ?? 1)})
      returning *
    `;
    return pageFrom(rows[0]);
  });

export const deletePage = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((id: number) => {
    const n = Number(id);
    if (!Number.isInteger(n) || n <= 0) throw new Error("Identifiant invalide.");
    return n;
  })
  .handler(async ({ data: id }) => {
    const sql = await getSql();
    await sql`delete from pages where id = ${id}`;
    return { ok: true as const };
  });

export const reorderPages = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((ids: number[]) => {
    if (!Array.isArray(ids) || ids.length > 200) throw new Error("Ordre invalide.");
    return ids.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);
  })
  .handler(async ({ data: ids }) => {
    const sql = await getSql();
    for (let i = 0; i < ids.length; i += 1) await sql`update pages set sort_order = ${i + 1} where id = ${ids[i]}`;
    return { ok: true as const };
  });
