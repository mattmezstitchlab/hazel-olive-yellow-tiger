import { createServerFn } from "@tanstack/react-start";
import { randomBytes, createHash, randomUUID } from "node:crypto";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { ownerMiddleware } from "@/lib/atelier/guard";
import {
  canEditRole,
  createBlankWedding,
  normalizeWeddingData,
  scopeWeddingData,
  weddingCounts,
} from "./demo";
import { WEDDING_TEMPLATES, getWeddingTemplate, templateSlugs } from "./templates";
import type {
  WeddingData,
  WeddingInvitationView,
  WeddingPublicView,
  WeddingRole,
  WeddingSummary,
  WeddingTemplate,
  WeddingWorkspace,
} from "./types";

const text = (value: unknown, max: number): string =>
  String(value ?? "").replaceAll("\u0000", "").slice(0, max);
const id = (value: unknown): string => text(value, 100);
const slugify = (value: string): string =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "mariage";
const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");
const newToken = (): string => randomBytes(32).toString("base64url");
const iso = (value: unknown): string => {
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(String(value ?? ""));
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
};
const parseJson = (value: unknown): unknown => {
  if (typeof value !== "string") return value;
  try { return JSON.parse(value); } catch { return {}; }
};

type WeddingRow = {
  id: string;
  owner_id: string;
  slug: string | null;
  template_slug: string;
  status: "draft" | "published";
  data: unknown;
  revision: number | bigint;
  created_at: unknown;
  updated_at: unknown;
  published_at: unknown;
};
type MembershipRow = {
  role: Exclude<WeddingRole, "guest">;
  vendor_id: string | null;
  email: string;
};

function dataFrom(row: WeddingRow): WeddingData {
  return normalizeWeddingData(parseJson(row.data), createBlankWedding(row.template_slug));
}

function summaryFrom(row: WeddingRow, role: WeddingRole): WeddingSummary {
  const data = dataFrom(row);
  return {
    id: row.id,
    slug: row.slug ?? "",
    template: row.template_slug,
    status: row.status,
    revision: Number(row.revision),
    first: data.profile.first,
    second: data.profile.second,
    date: data.profile.date,
    role,
    updatedAt: iso(row.updated_at),
  };
}

async function verifiedEmail(sql: Awaited<ReturnType<typeof getSql>>, userId: string): Promise<string> {
  const rows = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  return (rows[0]?.email ?? "").trim().toLowerCase();
}

async function membership(sql: Awaited<ReturnType<typeof getSql>>, weddingId: string, userId: string): Promise<MembershipRow | null> {
  const rows = await sql<MembershipRow>`
    select role, vendor_id, email from wedding_members
    where wedding_id = ${weddingId} and user_id = ${userId} and status = 'active' limit 1
  `;
  return rows[0] ?? null;
}

async function ownedWedding(sql: Awaited<ReturnType<typeof getSql>>, weddingId: string, userId: string): Promise<{ row: WeddingRow; member: MembershipRow }> {
  const rows = await sql<WeddingRow>`select * from weddings where id = ${weddingId} limit 1`;
  const row = rows[0];
  if (!row) throw new Error("Mariage introuvable.");
  const member = await membership(sql, weddingId, userId);
  if (!member) throw new Error("Accès refusé à cet espace privé.");
  return { row, member };
}

function canEdit(role: WeddingRole): boolean {
  return canEditRole(role);
}

function scopeData(data: WeddingData, member: MembershipRow): WeddingData {
  return scopeWeddingData(data, member.role, member.vendor_id);
}

async function workspaceFrom(row: WeddingRow, member: MembershipRow): Promise<WeddingWorkspace> {
  return {
    id: row.id,
    slug: row.slug ?? "",
    status: row.status,
    revision: Number(row.revision),
    role: member.role,
    data: scopeData(dataFrom(row), member),
  };
}

async function recordActivity(sql: Awaited<ReturnType<typeof getSql>>, weddingId: string, actorId: string, action: string, detail: unknown = {}) {
  await sql`insert into wedding_activity (wedding_id, actor_id, action, detail) values (${weddingId}, ${actorId}, ${action}, ${JSON.stringify(detail)}::jsonb)`;
}

async function saveVersion(sql: Awaited<ReturnType<typeof getSql>>, weddingId: string, revision: number, data: WeddingData, actorId: string) {
  await sql`insert into wedding_versions (wedding_id, revision, data, created_by) values (${weddingId}, ${revision}, ${JSON.stringify(data)}::jsonb, ${actorId})`;
}

async function uniqueWeddingSlug(sql: Awaited<ReturnType<typeof getSql>>, base: string, ignoreId?: string): Promise<string> {
  const root = slugify(base);
  let slug = root;
  let suffix = 2;
  for (;;) {
    const rows = await sql<{ id: string }>`select id from weddings where slug = ${slug} limit 1`;
    if (!rows[0] || rows[0].id === ignoreId) return slug;
    slug = `${root}-${suffix++}`;
  }
}

// ——— Templates: public reading and owner-only Atelier maître ———
type TemplateRow = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  config: unknown;
  published: boolean;
  version: number;
};

function templateFromRow(row: TemplateRow): WeddingTemplate {
  const base = getWeddingTemplate(row.slug);
  const parsed = parseJson(row.config);
  const config = parsed && typeof parsed === "object" ? parsed as Partial<WeddingTemplate> : {};
  const palette: Partial<WeddingTemplate["palette"]> = config.palette && typeof config.palette === "object" ? config.palette : {};
  return {
    ...base,
    slug: row.slug,
    name: text(row.name, 120) || base.name,
    tagline: text(row.tagline, 300) || base.tagline,
    description: text(row.description, 2000) || base.description,
    palette: {
      paper: text(palette.paper, 20) || base.palette.paper,
      ink: text(palette.ink, 20) || base.palette.ink,
      accent: text(palette.accent, 20) || base.palette.accent,
      soft: text(palette.soft, 20) || base.palette.soft,
    },
    font: config.font === "sans" || config.font === "display" || config.font === "editorial" ? config.font : base.font,
    layout: config.layout && ["eternal", "dolce", "botanical", "riviera", "midnight", "poetry", "studio", "disco"].includes(config.layout)
      ? config.layout : base.layout,
    image: text(config.image, 2_000_000) || base.image,
    features: Array.isArray(config.features) ? config.features.map((feature) => text(feature, 160)).filter(Boolean).slice(0, 8) : base.features,
    published: Boolean(row.published),
    version: Number(row.version) || 1,
  };
}

async function allTemplateRows(sql: Awaited<ReturnType<typeof getSql>>): Promise<TemplateRow[]> {
  return sql<TemplateRow>`select * from wedding_templates order by created_at asc`;
}

function mergeTemplates(rows: TemplateRow[], includeUnpublished: boolean): WeddingTemplate[] {
  const bySlug = new Map<string, WeddingTemplate>();
  for (const template of WEDDING_TEMPLATES) bySlug.set(template.slug, template);
  for (const row of rows) {
    if (!includeUnpublished && !row.published) bySlug.delete(row.slug);
    else bySlug.set(row.slug, templateFromRow(row));
  }
  return [...bySlug.values()].filter((template) => includeUnpublished || template.published);
}

export const getWeddingTemplates = createServerFn({ method: "GET" }).handler(async (): Promise<WeddingTemplate[]> => {
  const sql = await getSql();
  return mergeTemplates(await allTemplateRows(sql), false);
});

export const getMasterWeddingTemplates = createServerFn({ method: "GET" })
  .middleware([ownerMiddleware])
  .handler(async (): Promise<WeddingTemplate[]> => {
    const sql = await getSql();
    return mergeTemplates(await allTemplateRows(sql), true);
  });

export const saveWeddingTemplate = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((input: Partial<WeddingTemplate>) => input ?? {})
  .handler(async ({ data }) => {
    const sql = await getSql();
    const slug = slugify(text(data.slug, 80) || text(data.name, 120) || "modele");
    const base = getWeddingTemplate(slug);
    const existing = await sql<TemplateRow>`select * from wedding_templates where slug = ${slug} limit 1`;
    const previous = existing[0] ? templateFromRow(existing[0]) : base;
    const template: WeddingTemplate = {
      ...previous,
      slug,
      name: text(data.name, 120).trim() || previous.name,
      tagline: text(data.tagline, 300),
      description: text(data.description, 2000),
      palette: {
        paper: text(data.palette?.paper, 20) || previous.palette.paper,
        ink: text(data.palette?.ink, 20) || previous.palette.ink,
        accent: text(data.palette?.accent, 20) || previous.palette.accent,
        soft: text(data.palette?.soft, 20) || previous.palette.soft,
      },
      font: data.font ?? previous.font,
      layout: data.layout ?? previous.layout,
      image: text(data.image, 2_000_000) || previous.image,
      features: Array.isArray(data.features) ? data.features.map((feature) => text(feature, 160)).filter(Boolean).slice(0, 8) : previous.features,
      published: data.published === undefined ? previous.published : Boolean(data.published),
      version: Number(existing[0]?.version ?? 0) + 1,
    };
    await sql`
      insert into wedding_templates (slug, name, tagline, description, config, published, version, updated_at)
      values (${slug}, ${template.name}, ${template.tagline}, ${template.description}, ${JSON.stringify(template)}::jsonb, ${template.published}, ${template.version}, now())
      on conflict (slug) do update set name = excluded.name, tagline = excluded.tagline,
        description = excluded.description, config = excluded.config, published = excluded.published,
        version = excluded.version, updated_at = now()
    `;
    return template;
  });

export const duplicateWeddingTemplate = createServerFn({ method: "POST" })
  .middleware([ownerMiddleware])
  .validator((slug: string) => slugify(slug))
  .handler(async ({ data: slug }) => {
    const sql = await getSql();
    const rows = await sql<TemplateRow>`select * from wedding_templates where slug = ${slug} limit 1`;
    const base = rows[0] ? templateFromRow(rows[0]) : getWeddingTemplate(slug);
    const copySlug = `${slug}-copie-${Date.now().toString(36)}`.slice(0, 80);
    const copy: WeddingTemplate = { ...cloneTemplate(base), slug: copySlug, name: `${base.name} — copie`, published: false, version: 1 };
    await sql`insert into wedding_templates (slug, name, tagline, description, config, published, version) values (${copy.slug}, ${copy.name}, ${copy.tagline}, ${copy.description}, ${JSON.stringify(copy)}::jsonb, false, 1)`;
    return copy;
  });

function cloneTemplate(template: WeddingTemplate): WeddingTemplate {
  return JSON.parse(JSON.stringify(template)) as WeddingTemplate;
}

// ——— Wedding creation and private workspaces ———
export const createWedding = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { template?: string; profile?: Partial<WeddingData["profile"]> }) => ({
    template: templateSlugs.includes(slugify(text(input?.template, 80) || "eternite")) ? slugify(text(input?.template, 80) || "eternite") : "eternite",
    profile: input?.profile && typeof input.profile === "object" ? input.profile : {},
  }))
  .handler(async ({ data, context }): Promise<WeddingWorkspace> => {
    const sql = await getSql();
    const weddingId = randomUUID();
    const initial = createBlankWedding(data.template);
    initial.profile = normalizeWeddingData({ ...initial, profile: { ...initial.profile, ...data.profile } }, initial).profile;
    initial.template = data.template;
    const email = await verifiedEmail(sql, context.userId);
    await sql`insert into weddings (id, owner_id, template_slug, data) values (${weddingId}, ${context.userId}, ${data.template}, ${JSON.stringify(initial)}::jsonb)`;
    await sql`insert into wedding_members (wedding_id, user_id, email, role) values (${weddingId}, ${context.userId}, ${email}, 'couple')`;
    await saveVersion(sql, weddingId, 1, initial, context.userId);
    await recordActivity(sql, weddingId, context.userId, "created");
    const rows = await sql<WeddingRow>`select * from weddings where id = ${weddingId}`;
    return workspaceFrom(rows[0], { role: "couple", vendor_id: null, email });
  });

export const listMyWeddings = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<WeddingSummary[]> => {
    const sql = await getSql();
    const rows = await sql<(WeddingRow & { role: WeddingRole })>`
      select w.*, m.role from weddings w join wedding_members m on m.wedding_id = w.id
      where m.user_id = ${context.userId} and m.status = 'active' order by w.updated_at desc
    `;
    return rows.map((row) => summaryFrom(row, row.role));
  });

export const getWeddingWorkspace = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((value: string) => id(value))
  .handler(async ({ data: weddingId, context }): Promise<WeddingWorkspace> => {
    const sql = await getSql();
    const { row, member } = await ownedWedding(sql, weddingId, context.userId);
    return workspaceFrom(row, member);
  });

export const listWeddingMembers = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((value: string) => id(value))
  .handler(async ({ data: weddingId, context }) => {
    const sql = await getSql();
    const { member } = await ownedWedding(sql, weddingId, context.userId);
    if (member.role !== "couple" && member.role !== "admin") throw new Error("La liste des collaborateurs est réservée aux mariés.");
    const rows = await sql<{ user_id: string; email: string; role: Exclude<WeddingRole, "guest">; status: string }>`
      select user_id, email, role, status from wedding_members
      where wedding_id = ${weddingId} order by created_at asc
    `;
    return rows.map((row) => ({
      userId: row.user_id,
      email: row.email,
      role: row.role,
      status: row.status,
      current: row.user_id === context.userId,
    }));
  });

export const updateWedding = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; revision: number; data: WeddingData }) => {
    const revision = Number(input?.revision);
    return {
      id: id(input?.id),
      revision: Number.isSafeInteger(revision) && revision > 0 ? revision : 0,
      data: input?.data,
    };
  })
  .handler(async ({ data, context }): Promise<WeddingWorkspace> => {
    const sql = await getSql();
    const { row, member } = await ownedWedding(sql, data.id, context.userId);
    if (!canEdit(member.role)) throw new Error("Votre rôle ne permet pas de modifier ce mariage.");
    const current = dataFrom(row);
    const next = normalizeWeddingData(data.data, current);
    const currentRevision = Number(row.revision);
    if (data.revision !== currentRevision) {
      throw new Error("Une version plus récente existe. Rechargez la page avant d’enregistrer.");
    }
    const revision = currentRevision + 1;
    const rows = await sql<WeddingRow>`
      update weddings set data = ${JSON.stringify(next)}::jsonb, template_slug = ${next.template},
        revision = ${revision}, updated_at = now()
      where id = ${data.id} and revision = ${currentRevision} returning *
    `;
    if (!rows[0]) throw new Error("Une version plus récente existe. Rechargez la page avant d’enregistrer.");
    await saveVersion(sql, data.id, revision, next, context.userId);
    await recordActivity(sql, data.id, context.userId, "updated", { revision });
    return workspaceFrom(rows[0], member);
  });

export const publishWedding = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: string) => id(value))
  .handler(async ({ data: weddingId, context }): Promise<{ slug: string; url: string }> => {
    const sql = await getSql();
    const { row, member } = await ownedWedding(sql, weddingId, context.userId);
    if (member.role !== "couple" && member.role !== "admin") throw new Error("Seuls les mariés peuvent publier le site.");
    const current = dataFrom(row);
    const coupleSlug = [current.profile.first, current.profile.second]
      .map((name) => name.trim()).filter(Boolean).join("-");
    const slug = await uniqueWeddingSlug(sql, coupleSlug || `mariage-${weddingId.slice(0, 8)}`, weddingId);
    const currentRevision = Number(row.revision);
    const revision = currentRevision + 1;
    const updated = await sql<WeddingRow>`
      update weddings set slug = ${slug}, status = 'published', published_at = coalesce(published_at, now()),
        revision = ${revision}, updated_at = now()
      where id = ${weddingId} and revision = ${currentRevision} returning *
    `;
    if (!updated[0]) throw new Error("Une version plus récente existe. Rechargez la page avant de publier.");
    await saveVersion(sql, weddingId, revision, current, context.userId);
    await recordActivity(sql, weddingId, context.userId, "published", { slug });
    return { slug, url: `/mariage/${slug}` };
  });

export const getPublishedWedding = createServerFn({ method: "GET" })
  .validator((value: string) => slugify(value))
  .handler(async ({ data: slug }): Promise<WeddingPublicView | null> => {
    const sql = await getSql();
    const rows = await sql<WeddingRow>`select * from weddings where slug = ${slug} and status = 'published' limit 1`;
    const row = rows[0];
    if (!row) return null;
    const data = dataFrom(row);
    return {
      slug: row.slug ?? slug,
      template: row.template_slug,
      profile: {
        first: data.profile.first,
        second: data.profile.second,
        date: data.profile.date,
        place: data.profile.place,
        photo: data.profile.photo,
        story: data.profile.story,
        dedication: data.profile.dedication,
        menu: data.profile.menu,
      },
      sections: data.sections.filter((section) => section.visible).sort((a, b) => a.order - b.order),
      events: data.events.filter((event) => event.lane !== "Coulisses").sort((a, b) => a.time.localeCompare(b.time)),
    };
  });

// ——— Personal invitations and collaboration ———
export const inviteWeddingMember = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { weddingId: string; email: string; role: WeddingRole; vendorId?: string }) => ({
    weddingId: id(input?.weddingId),
    email: text(input?.email, 180).trim().toLowerCase(),
    role: input?.role,
    vendorId: id(input?.vendorId) || null,
  }))
  .handler(async ({ data, context }): Promise<{ token: string; url: string }> => {
    if (!data.email || !/^\S+@\S+\.\S+$/.test(data.email)) throw new Error("Une adresse e-mail valide est requise.");
    if (!data.role || !["vendor", "witness", "organizer"].includes(data.role)) throw new Error("Rôle de collaboration invalide.");
    const sql = await getSql();
    const { member } = await ownedWedding(sql, data.weddingId, context.userId);
    if (member.role !== "couple" && member.role !== "admin") throw new Error("Seuls les mariés peuvent gérer les collaborations.");
    const token = newToken();
    const invitationId = randomUUID();
    const expires = new Date(Date.now() + 14 * 86400000);
    await sql`insert into wedding_invitations (id, wedding_id, email, role, vendor_id, token_hash, expires_at, invited_by) values (${invitationId}, ${data.weddingId}, ${data.email}, ${data.role}, ${data.vendorId}, ${hashToken(token)}, ${expires}, ${context.userId})`;
    await recordActivity(sql, data.weddingId, context.userId, "invited", { email: data.email, role: data.role });
    return { token, url: `/invitation/${token}` };
  });

export const inviteWeddingGuest = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { weddingId: string; guestId: string; email: string }) => ({
    weddingId: id(input?.weddingId), guestId: id(input?.guestId), email: text(input?.email, 180).trim().toLowerCase(),
  }))
  .handler(async ({ data, context }): Promise<{ token: string; url: string }> => {
    if (!/^\S+@\S+\.\S+$/.test(data.email)) throw new Error("Une adresse e-mail valide est requise.");
    const sql = await getSql();
    const { row, member } = await ownedWedding(sql, data.weddingId, context.userId);
    if (member.role !== "couple" && member.role !== "admin") throw new Error("Seuls les mariés peuvent inviter des invités.");
    const current = dataFrom(row);
    const guest = current.guests.find((item) => item.id === data.guestId);
    if (!guest) throw new Error("Invité introuvable.");
    guest.email = data.email;
    const token = newToken();
    const invitationId = randomUUID();
    const revision = Number(row.revision) + 1;
    const updated = await sql<WeddingRow>`
      update weddings set data = ${JSON.stringify(current)}::jsonb, revision = ${revision}, updated_at = now()
      where id = ${data.weddingId} and revision = ${Number(row.revision)} returning *
    `;
    if (!updated[0]) throw new Error("Une version plus récente existe. Rechargez avant d’inviter.");
    await saveVersion(sql, data.weddingId, revision, current, context.userId);
    await sql`insert into wedding_invitations (id, wedding_id, email, role, guest_id, token_hash, expires_at, invited_by) values (${invitationId}, ${data.weddingId}, ${data.email}, 'guest', ${data.guestId}, ${hashToken(token)}, ${new Date(Date.now() + 90 * 86400000)}, ${context.userId})`;
    // A re-invitation replaces every earlier link for this household.
    await sql`update wedding_invitations set status = 'revoked' where wedding_id = ${data.weddingId} and guest_id = ${data.guestId} and id <> ${invitationId} and status <> 'revoked'`;
    await recordActivity(sql, data.weddingId, context.userId, "guest_invited", { guestId: data.guestId });
    return { token, url: `/invitation/${token}` };
  });

export const getWeddingInvitation = createServerFn({ method: "GET" })
  .validator((value: string) => text(value, 200))
  .handler(async ({ data: token }): Promise<WeddingInvitationView | { collaboration: true; weddingId: string; email: string; role: WeddingRole; status: string } | null> => {
    if (!token) return null;
    const sql = await getSql();
    const rows = await sql<(WeddingRow & { invitation_id: string; invitation_email: string; invitation_role: WeddingRole; invitation_status: string; invitation_expires: unknown; invitation_guest_id: string | null })>`
      select w.*, i.id as invitation_id, i.email as invitation_email, i.role as invitation_role,
        i.status as invitation_status, i.expires_at as invitation_expires, i.guest_id as invitation_guest_id
      from wedding_invitations i join weddings w on w.id = i.wedding_id
      where i.token_hash = ${hashToken(token)} limit 1
    `;
    const row = rows[0];
    if (!row || row.invitation_status === "revoked" || (row.invitation_expires && new Date(String(row.invitation_expires)).getTime() < Date.now())) return null;
    if (row.invitation_role !== "guest") {
      return { collaboration: true, weddingId: row.id, email: row.invitation_email, role: row.invitation_role, status: row.invitation_status };
    }
    const data = dataFrom(row);
    const guest = data.guests.find((item) => item.id === row.invitation_guest_id);
    if (!guest) return null;
    return {
      slug: row.slug ?? "",
      template: row.template_slug,
      profile: {
        first: data.profile.first, second: data.profile.second, date: data.profile.date,
        place: data.profile.place, photo: data.profile.photo, dedication: data.profile.dedication,
      },
      guest: { id: guest.id, name: guest.name, count: guest.count, confirmed: guest.confirmed, declined: guest.declined, meal: guest.meal, status: guest.status },
      events: data.events.filter((event) => event.lane !== "Coulisses").sort((a, b) => a.time.localeCompare(b.time)),
    };
  });

export const acceptWeddingInvitation = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((value: string) => text(value, 200))
  .handler(async ({ data: token, context }): Promise<{ weddingId: string }> => {
    const sql = await getSql();
    const rows = await sql<{ id: string; wedding_id: string; email: string; role: WeddingRole; vendor_id: string | null; status: string; expires_at: unknown }>`
      select id, wedding_id, email, role, vendor_id, status, expires_at from wedding_invitations
      where token_hash = ${hashToken(token)} limit 1
    `;
    const invitation = rows[0];
    if (!invitation || invitation.status === "revoked" || invitation.role === "guest") throw new Error("Invitation invalide.");
    if (invitation.expires_at && new Date(String(invitation.expires_at)).getTime() < Date.now()) throw new Error("Cette invitation a expiré.");
    const email = await verifiedEmail(sql, context.userId);
    if (!email || invitation.email.toLowerCase() !== email) throw new Error("Cette invitation est réservée à une autre adresse e-mail.");
    const existingRows = await sql<{ role: WeddingRole; status: string }>`
      select role, status from wedding_members where wedding_id = ${invitation.wedding_id} and user_id = ${context.userId} limit 1
    `;
    const existing = existingRows[0];
    if (invitation.status === "accepted") {
      // Repeating the same acceptance is harmless only for the member who already joined.
      if (!existing || existing.status !== "active" || existing.role !== invitation.role) {
        throw new Error("Cette invitation a déjà été utilisée par un autre compte.");
      }
      return { weddingId: invitation.wedding_id };
    }
    if (invitation.status !== "pending") throw new Error("Invitation invalide.");
    if (existing && (existing.role === "couple" || existing.role === "admin") && existing.role !== invitation.role) {
      throw new Error("Ce compte possède déjà un accès privilégié.");
    }
    const claimed = await sql`update wedding_invitations set status = 'accepted' where id = ${invitation.id} and status = 'pending' returning id`;
    if (!claimed[0]) throw new Error("Cette invitation a déjà été utilisée.");
    await sql`
      insert into wedding_members (wedding_id, user_id, email, role, vendor_id, invited_by)
      values (${invitation.wedding_id}, ${context.userId}, ${email}, ${invitation.role}, ${invitation.vendor_id}, ${context.userId})
      on conflict (wedding_id, user_id) do update set role = excluded.role, vendor_id = excluded.vendor_id,
        email = excluded.email, status = 'active', invited_by = excluded.invited_by
    `;
    await recordActivity(sql, invitation.wedding_id, context.userId, "invitation_accepted");
    return { weddingId: invitation.wedding_id };
  });

export const revokeWeddingMember = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { weddingId: string; userId: string }) => ({ weddingId: id(input?.weddingId), userId: id(input?.userId) }))
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    const sql = await getSql();
    const { member } = await ownedWedding(sql, data.weddingId, context.userId);
    if (member.role !== "couple" && member.role !== "admin") throw new Error("Seuls les mariés peuvent révoquer un accès.");
    if (data.userId === context.userId) throw new Error("Vous ne pouvez pas révoquer votre propre accès.");
    const targets = await sql<{ user_id: string; role: WeddingRole; email: string }>`
      select user_id, role, email from wedding_members where wedding_id = ${data.weddingId} and user_id = ${data.userId} limit 1
    `;
    const target = targets[0];
    if (!target) throw new Error("Membre introuvable.");
    if (target.role === "couple" && member.role !== "admin") throw new Error("Un marié ne peut pas être révoqué par un organisateur.");
    await sql`update wedding_members set status = 'revoked' where wedding_id = ${data.weddingId} and user_id = ${data.userId}`;
    await sql`update wedding_invitations set status = 'revoked' where wedding_id = ${data.weddingId} and email = ${target.email} and role <> 'guest' and status <> 'revoked'`;
    await recordActivity(sql, data.weddingId, context.userId, "member_revoked", { userId: data.userId });
    return { ok: true };
  });

export const revokeWeddingInvitation = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { weddingId: string; guestId: string; email: string }) => ({ weddingId: id(input?.weddingId), guestId: id(input?.guestId), email: text(input?.email, 180).trim().toLowerCase() }))
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    const sql = await getSql();
    const { member } = await ownedWedding(sql, data.weddingId, context.userId);
    if (member.role !== "couple" && member.role !== "admin") throw new Error("Seuls les mariés peuvent révoquer une invitation.");
    if (!data.email || !data.guestId) throw new Error("Une adresse e-mail et un foyer sont requis.");
    await sql`update wedding_invitations set status = 'revoked' where wedding_id = ${data.weddingId} and guest_id = ${data.guestId} and email = ${data.email} and status <> 'revoked'`;
    await recordActivity(sql, data.weddingId, context.userId, "invitation_revoked", { email: data.email });
    return { ok: true };
  });

export const submitWeddingRsvp = createServerFn({ method: "POST" })
  .validator((input: { token: string; status: "confirmed" | "declined" | "pending"; meal?: string; notes?: string; count?: number }) => ({
    token: text(input?.token, 200),
    status: input?.status === "confirmed" || input?.status === "declined" ? input.status : "pending" as const,
    meal: text(input?.meal, 300), notes: text(input?.notes, 2000),
    count: Math.max(1, Math.min(100, Math.round(Number(input?.count) || 1))),
  }))
  .handler(async ({ data }): Promise<{ counts: ReturnType<typeof weddingCounts>; guest: { status: string; confirmed: number; declined: number } }> => {
    const sql = await getSql();
    const rows = await sql<(WeddingRow & { invitation_id: string; invitation_status: string; invitation_guest_id: string | null; invitation_role: WeddingRole; invitation_expires: unknown })>`
      select w.*, i.id as invitation_id, i.status as invitation_status, i.guest_id as invitation_guest_id, i.role as invitation_role, i.expires_at as invitation_expires
      from wedding_invitations i join weddings w on w.id = i.wedding_id
      where i.token_hash = ${hashToken(data.token)} limit 1
    `;
    const row = rows[0];
    if (!row || row.invitation_role !== "guest" || row.invitation_status === "revoked" || !row.invitation_guest_id) throw new Error("Invitation invalide ou révoquée.");
    if (row.invitation_expires && new Date(String(row.invitation_expires)).getTime() < Date.now()) throw new Error("Cette invitation a expiré.");
    const current = dataFrom(row);
    const guest = current.guests.find((item) => item.id === row.invitation_guest_id);
    if (!guest) throw new Error("Invité introuvable.");
    guest.status = data.status;
    guest.confirmed = data.status === "confirmed" ? data.count : 0;
    guest.declined = data.status === "declined" ? data.count : 0;
    guest.count = data.count;
    if (data.meal) guest.meal = data.meal;
    if (data.notes) guest.notes = data.notes;
    const currentRevision = Number(row.revision);
    const revision = currentRevision + 1;
    const updated = await sql<WeddingRow>`
      update weddings set data = ${JSON.stringify(current)}::jsonb, revision = ${revision}, updated_at = now()
      where id = ${row.id} and revision = ${currentRevision} returning id
    `;
    if (!updated[0]) throw new Error("Une réponse plus récente existe. Rechargez votre invitation avant de répondre.");
    await sql`update wedding_invitations set status = 'accepted' where id = ${row.invitation_id}`;
    await saveVersion(sql, row.id, revision, current, "guest-rsvp");
    await recordActivity(sql, row.id, "guest-rsvp", "rsvp", { guestId: guest.id, status: data.status });
    return { counts: weddingCounts(current), guest: { status: guest.status, confirmed: guest.confirmed, declined: guest.declined } };
  });

export const getWeddingVersions = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((value: string) => id(value))
  .handler(async ({ data: weddingId, context }): Promise<{ id: number; revision: number; created_by: string; created_at: string }[]> => {
    const sql = await getSql();
    const { member } = await ownedWedding(sql, weddingId, context.userId);
    if (!canEdit(member.role)) throw new Error("L’historique est réservé aux mariés et administrateurs.");
    const rows = await sql<{ id: number; revision: number; created_by: string; created_at: unknown }>`
      select id, revision, created_by, created_at from wedding_versions where wedding_id = ${weddingId} order by revision desc limit 30
    `;
    return rows.map((row) => ({ id: Number(row.id), revision: Number(row.revision), created_by: row.created_by, created_at: iso(row.created_at) }));
  });

export const restoreWeddingVersion = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { weddingId: string; revision: number }) => ({ weddingId: id(input?.weddingId), revision: Number(input?.revision) || 1 }))
  .handler(async ({ data, context }): Promise<WeddingWorkspace> => {
    const sql = await getSql();
    const { row, member } = await ownedWedding(sql, data.weddingId, context.userId);
    if (!canEdit(member.role)) throw new Error("Vous ne pouvez pas restaurer cette version.");
    const versions = await sql<{ data: unknown }>`select data from wedding_versions where wedding_id = ${data.weddingId} and revision = ${data.revision} limit 1`;
    if (!versions[0]) throw new Error("Version introuvable.");
    const restored = normalizeWeddingData(parseJson(versions[0].data), dataFrom(row));
    const currentRevision = Number(row.revision);
    const revision = currentRevision + 1;
    const rows = await sql<WeddingRow>`
      update weddings set data = ${JSON.stringify(restored)}::jsonb, template_slug = ${restored.template},
        revision = ${revision}, updated_at = now()
      where id = ${data.weddingId} and revision = ${currentRevision} returning *
    `;
    if (!rows[0]) throw new Error("Une version plus récente existe. Rechargez la page avant de restaurer.");
    await saveVersion(sql, data.weddingId, revision, restored, context.userId);
    await recordActivity(sql, data.weddingId, context.userId, "restored", { from: data.revision });
    return workspaceFrom(rows[0], member);
  });
