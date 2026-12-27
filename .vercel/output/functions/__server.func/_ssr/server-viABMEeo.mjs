import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { f as getSql, i as IMAGE_KEYS, m as ownerMiddleware, n as CONTENT_KEYS, o as SIZES, s as STATES, t as CATEGORIES } from "./guard-C6-A7foo.mjs";
// node_modules/.nitro/vite/services/ssr/assets/server-viABMEeo.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var KEY_SET = new Set(CONTENT_KEYS);
var CATEGORY_SET = new Set(CATEGORIES);
var STATE_SET = new Set(STATES);
var SIZE_SET = new Set(SIZES);
function text(value, max) {
	return String(value ?? "").replace(/\u0000/g, "").slice(0, max);
}
function cleanLink(value) {
	if (!value) return "";
	return /^https:\/\/[^\s]+$/i.test(value) ? value : "";
}
function cleanMedia(value, label = "Image") {
	const v = value.trim();
	if (!v) return "";
	if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(v)) {
		if (v.length > 2e6) throw new Error(`${label} trop lourde. Compressez-la sous 1,5 Mo.`);
		return v.replace(/\s/g, "");
	}
	if (/^https:\/\/[^\s]+$/i.test(v) && v.length < 2e3) return v;
	throw new Error(`${label} invalide. Utilisez un fichier image ou une URL https.`);
}
function asContent(value) {
	let raw = value;
	if (typeof raw === "string") try {
		raw = JSON.parse(raw);
	} catch {
		return {};
	}
	if (!raw || typeof raw !== "object") return {};
	const source = raw;
	const gallery = Array.isArray(source.gallery) ? source.gallery.map((item) => text(item, 2e6)).filter(Boolean).slice(0, 24) : [];
	return {
		context: text(source.context, 8e3),
		process: text(source.process, 8e3),
		mechanism: text(source.mechanism, 8e3),
		limits: text(source.limits, 8e3),
		next: text(source.next, 8e3),
		skills: text(source.skills, 4e3),
		link: cleanLink(text(source.link, 2e3)),
		gallery
	};
}
function iso(value) {
	if (value instanceof Date) return value.toISOString();
	const parsed = new Date(String(value ?? ""));
	return Number.isNaN(parsed.getTime()) ? (/* @__PURE__ */ new Date()).toISOString() : parsed.toISOString();
}
function slugify(value) {
	return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "recherche";
}
function projectFrom(row) {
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
		sort_order: Number(row.sort_order)
	};
}
function journalFrom(row) {
	return {
		id: Number(row.id),
		title: row.title,
		body: row.body ?? "",
		image_url: row.image_url ?? "",
		created_at: iso(row.created_at),
		project_id: row.project_id == null ? null : Number(row.project_id),
		published: Boolean(row.published)
	};
}
async function readContent() {
	const rows = await (await getSql())`select key, value from site_content`;
	const content = {};
	for (const key of CONTENT_KEYS) content[key] = "";
	for (const row of rows) if (KEY_SET.has(row.key)) content[row.key] = row.value ?? "";
	return content;
}
async function readProjects(publishedOnly) {
	const sql = await getSql();
	return (publishedOnly ? await sql`select * from projects where published = true order by sort_order asc, id asc` : await sql`select * from projects order by sort_order asc, id asc`).map(projectFrom);
}
async function readJournal(publishedOnly) {
	const sql = await getSql();
	return (publishedOnly ? await sql`select * from journal where published = true order by created_at desc, id desc` : await sql`select * from journal order by created_at desc, id desc`).map(journalFrom);
}
async function uniqueSlug(base, ignoreId) {
	const sql = await getSql();
	let slug = slugify(base);
	const root = slug;
	let n = 2;
	for (;;) {
		const rows = await sql`select id from projects where slug = ${slug} limit 1`;
		if (!rows.length || ignoreId != null && Number(rows[0].id) === ignoreId) return slug;
		slug = `${root}-${n++}`;
	}
}
var getPublicSite_createServerFn_handler = createServerRpc({
	id: "5d95c25b04d457b8749882f33200df698128b4bdfcc7ae5701807be3fbf65af6",
	name: "getPublicSite",
	filename: "src/lib/atelier/server.ts"
}, (opts) => getPublicSite.__executeServer(opts));
var getPublicSite = createServerFn({ method: "GET" }).handler(getPublicSite_createServerFn_handler, async () => {
	const [projects, journal, content] = await Promise.all([
		readProjects(true),
		readJournal(true),
		readContent()
	]);
	return {
		projects,
		journal,
		content
	};
});
var getProjectBySlug_createServerFn_handler = createServerRpc({
	id: "23cf3f29acaade4760b242c2898568b98dcd6f44fcf3dffb35b29bb082e03f43",
	name: "getProjectBySlug",
	filename: "src/lib/atelier/server.ts"
}, (opts) => getProjectBySlug.__executeServer(opts));
var getProjectBySlug = createServerFn({ method: "GET" }).validator((slug) => text(slug, 80)).handler(getProjectBySlug_createServerFn_handler, async ({ data: slug }) => {
	const rows = await (await getSql())`select * from projects where slug = ${slug} and published = true limit 1`;
	return rows[0] ? projectFrom(rows[0]) : null;
});
var getAtelierBundle_createServerFn_handler = createServerRpc({
	id: "6232c3d14b69363a68ace4302fdb3b152333f20a9197e52c020cbc1735af6147",
	name: "getAtelierBundle",
	filename: "src/lib/atelier/server.ts"
}, (opts) => getAtelierBundle.__executeServer(opts));
var getAtelierBundle = createServerFn({ method: "GET" }).middleware([ownerMiddleware]).handler(getAtelierBundle_createServerFn_handler, async () => {
	const sql = await getSql();
	const [projects, journal, content, contributionRows] = await Promise.all([
		readProjects(false),
		readJournal(false),
		readContent(),
		sql`select id, name, email, skill, project, message, read, created_at from contributions order by created_at desc, id desc`
	]);
	return {
		projects,
		journal,
		content,
		contributions: contributionRows.map((row) => ({
			id: Number(row.id),
			name: row.name,
			email: row.email,
			skill: row.skill ?? "",
			project: row.project ?? "",
			message: row.message,
			read: Boolean(row.read),
			created_at: iso(row.created_at)
		}))
	};
});
var saveContents_createServerFn_handler = createServerRpc({
	id: "61a60c3ae51115ef86356255dfd911b2103aafe78f43acf2fa1bfbcdaf1d3847",
	name: "saveContents",
	filename: "src/lib/atelier/server.ts"
}, (opts) => saveContents.__executeServer(opts));
var saveContents = createServerFn({ method: "POST" }).middleware([ownerMiddleware]).validator((entries) => {
	if (!Array.isArray(entries) || entries.length === 0 || entries.length > CONTENT_KEYS.length) throw new Error("Rien à enregistrer.");
	return entries.map((entry) => ({
		key: text(entry?.key, 80),
		value: String(entry?.value ?? "")
	}));
}).handler(saveContents_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	for (const entry of data) {
		if (!KEY_SET.has(entry.key)) throw new Error("Bloc de texte inconnu.");
		const key = entry.key;
		await sql`
        insert into site_content (key, value) values (${key}, ${IMAGE_KEYS.has(key) ? cleanMedia(entry.value) : text(entry.value, 2e4)})
        on conflict (key) do update set value = excluded.value
      `;
	}
	return readContent();
});
var saveProject_createServerFn_handler = createServerRpc({
	id: "1e7b8ba40d6f8d857c4433c6aa89b7fc68f5975ec2b6f88595885637f63f2ce1",
	name: "saveProject",
	filename: "src/lib/atelier/server.ts"
}, (opts) => saveProject.__executeServer(opts));
var saveProject = createServerFn({ method: "POST" }).middleware([ownerMiddleware]).validator((input) => input ?? {}).handler(saveProject_createServerFn_handler, async ({ data }) => {
	const title = text(data.title, 180).trim();
	if (!title) throw new Error("Le titre est requis.");
	const category = CATEGORY_SET.has(String(data.category)) ? String(data.category) : "Expérimentations";
	const status = STATE_SET.has(String(data.status)) ? String(data.status) : "Hypothèse";
	const size = SIZE_SET.has(String(data.size)) ? String(data.size) : "square";
	const year = text(data.year, 8).trim() || String((/* @__PURE__ */ new Date()).getFullYear());
	const description = text(data.description, 4e3);
	const image = cleanMedia(text(data.image_url, 2e6));
	const content = asContent(data.content);
	for (const url of content.gallery ?? []) cleanMedia(url, "Galerie");
	const featured = Boolean(data.featured);
	const published = Boolean(data.published);
	const sql = await getSql();
	const id = Number(data.id);
	if (Number.isInteger(id) && id > 0) {
		const rows = await sql`
        update projects set
          slug = ${await uniqueSlug(text(data.slug, 80) || title, id)}, title = ${title}, category = ${category}, year = ${year}, status = ${status},
          image_url = ${image}, description = ${description}, content = ${JSON.stringify(content)}::jsonb,
          size = ${size}, featured = ${featured}, published = ${published}
        where id = ${id}
        returning *
      `;
		if (!rows[0]) throw new Error("Projet introuvable.");
		return projectFrom(rows[0]);
	}
	const slug = await uniqueSlug(text(data.slug, 80) || title);
	const orderRows = await sql`select coalesce(max(sort_order), 0) + 1 as next from projects`;
	return projectFrom((await sql`
      insert into projects (slug, title, category, year, status, image_url, description, content, size, featured, published, sort_order)
      values (${slug}, ${title}, ${category}, ${year}, ${status}, ${image}, ${description}, ${JSON.stringify(content)}::jsonb, ${size}, ${featured}, ${published}, ${Number(orderRows[0]?.next ?? 1)})
      returning *
    `)[0]);
});
var deleteProject_createServerFn_handler = createServerRpc({
	id: "aa93211d4b1b54c8f74cb8ac775467f4bf7592eff8bf4f4a874e320be8649b67",
	name: "deleteProject",
	filename: "src/lib/atelier/server.ts"
}, (opts) => deleteProject.__executeServer(opts));
var deleteProject = createServerFn({ method: "POST" }).middleware([ownerMiddleware]).validator((id) => {
	const n = Number(id);
	if (!Number.isInteger(n) || n <= 0) throw new Error("Identifiant invalide.");
	return n;
}).handler(deleteProject_createServerFn_handler, async ({ data: id }) => {
	const sql = await getSql();
	await sql`update journal set project_id = null where project_id = ${id}`;
	await sql`delete from projects where id = ${id}`;
	return { ok: true };
});
var reorderProjects_createServerFn_handler = createServerRpc({
	id: "cf04b9335fbd997f3c3bfa26bd34f0de0252e5b3defaedfbc4b4f483eeccd9d6",
	name: "reorderProjects",
	filename: "src/lib/atelier/server.ts"
}, (opts) => reorderProjects.__executeServer(opts));
var reorderProjects = createServerFn({ method: "POST" }).middleware([ownerMiddleware]).validator((ids) => {
	if (!Array.isArray(ids) || ids.length > 200) throw new Error("Ordre invalide.");
	return ids.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);
}).handler(reorderProjects_createServerFn_handler, async ({ data: ids }) => {
	const sql = await getSql();
	for (let i = 0; i < ids.length; i += 1) await sql`update projects set sort_order = ${i + 1} where id = ${ids[i]}`;
	return { ok: true };
});
var saveJournal_createServerFn_handler = createServerRpc({
	id: "3ac11dfe61881c8e393c30536c8553aa23b0a58867a4485eae5b0995608e234e",
	name: "saveJournal",
	filename: "src/lib/atelier/server.ts"
}, (opts) => saveJournal.__executeServer(opts));
var saveJournal = createServerFn({ method: "POST" }).middleware([ownerMiddleware]).validator((input) => input ?? {}).handler(saveJournal_createServerFn_handler, async ({ data }) => {
	const title = text(data.title, 180).trim();
	const body = text(data.body, 2e4).trim();
	if (!title || !body) throw new Error("Titre et note sont requis.");
	const image = cleanMedia(text(data.image_url, 2e6));
	const published = Boolean(data.published);
	const projectId = Number(data.project_id);
	const linked = Number.isInteger(projectId) && projectId > 0 ? projectId : null;
	const sql = await getSql();
	const id = Number(data.id);
	if (Number.isInteger(id) && id > 0) {
		const rows = await sql`
        update journal set title = ${title}, body = ${body}, image_url = ${image}, project_id = ${linked}, published = ${published}
        where id = ${id} returning *
      `;
		if (!rows[0]) throw new Error("Note introuvable.");
		return journalFrom(rows[0]);
	}
	return journalFrom((await sql`
      insert into journal (title, body, image_url, project_id, published)
      values (${title}, ${body}, ${image}, ${linked}, ${published})
      returning *
    `)[0]);
});
var deleteJournal_createServerFn_handler = createServerRpc({
	id: "6b01ddb211a499ff69b9d4824673af671d86b2488185ea13eabbedf6bde0a9dd",
	name: "deleteJournal",
	filename: "src/lib/atelier/server.ts"
}, (opts) => deleteJournal.__executeServer(opts));
var deleteJournal = createServerFn({ method: "POST" }).middleware([ownerMiddleware]).validator((id) => {
	const n = Number(id);
	if (!Number.isInteger(n) || n <= 0) throw new Error("Identifiant invalide.");
	return n;
}).handler(deleteJournal_createServerFn_handler, async ({ data: id }) => {
	await (await getSql())`delete from journal where id = ${id}`;
	return { ok: true };
});
var sendContribution_createServerFn_handler = createServerRpc({
	id: "d31356d2261d43d4aaafe7d81be9f8757d19b77e8847bc3956fb94bcbfb32145",
	name: "sendContribution",
	filename: "src/lib/atelier/server.ts"
}, (opts) => sendContribution.__executeServer(opts));
var sendContribution = createServerFn({ method: "POST" }).validator((input) => input ?? {}).handler(sendContribution_createServerFn_handler, async ({ data }) => {
	const name = text(data.name, 120).trim();
	const email = text(data.email, 180).trim().toLowerCase();
	const skill = text(data.skill, 160).trim();
	const project = text(data.project, 180).trim();
	const message = text(data.message, 4e3).trim();
	if (name.length < 2) throw new Error("Indiquez votre nom.");
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Adresse e-mail invalide.");
	if (message.length < 10) throw new Error("Le message est trop court.");
	if (data.consent !== true) throw new Error("Le consentement est requis.");
	await (await getSql())`
      insert into contributions (name, email, skill, project, message, consent, private, read)
      values (${name}, ${email}, ${skill}, ${project}, ${message}, true, true, false)
    `;
	return { ok: true };
});
var setContributionRead_createServerFn_handler = createServerRpc({
	id: "0f617617be75f11e5195227594297796132a8c26426c5605b55758522c5a380d",
	name: "setContributionRead",
	filename: "src/lib/atelier/server.ts"
}, (opts) => setContributionRead.__executeServer(opts));
var setContributionRead = createServerFn({ method: "POST" }).middleware([ownerMiddleware]).validator((input) => ({
	id: Number(input?.id),
	read: Boolean(input?.read)
})).handler(setContributionRead_createServerFn_handler, async ({ data }) => {
	if (!Number.isInteger(data.id) || data.id <= 0) throw new Error("Identifiant invalide.");
	await (await getSql())`update contributions set read = ${data.read} where id = ${data.id}`;
	return { ok: true };
});
var deleteContribution_createServerFn_handler = createServerRpc({
	id: "9032cdff4a43ce492d7060cc1670e5152568b4f7400a1afc9b9f86713948ea79",
	name: "deleteContribution",
	filename: "src/lib/atelier/server.ts"
}, (opts) => deleteContribution.__executeServer(opts));
var deleteContribution = createServerFn({ method: "POST" }).middleware([ownerMiddleware]).validator((id) => {
	const n = Number(id);
	if (!Number.isInteger(n) || n <= 0) throw new Error("Identifiant invalide.");
	return n;
}).handler(deleteContribution_createServerFn_handler, async ({ data: id }) => {
	await (await getSql())`delete from contributions where id = ${id}`;
	return { ok: true };
});
var importArchive_createServerFn_handler = createServerRpc({
	id: "ef8c9ea14f2c5f702c6c800dec5fddb9eb4a9069f46e3421d939f559b70d37a6",
	name: "importArchive",
	filename: "src/lib/atelier/server.ts"
}, (opts) => importArchive.__executeServer(opts));
var importArchive = createServerFn({ method: "POST" }).middleware([ownerMiddleware]).validator((payload) => {
	if (!payload || typeof payload !== "object") throw new Error("Fichier de sauvegarde invalide.");
	return payload;
}).handler(importArchive_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	const imported = {
		projects: 0,
		journal: 0,
		site_content: 0
	};
	if (Array.isArray(data.site_content)) for (const row of data.site_content) {
		const item = row;
		const key = text(item?.key, 80);
		if (!KEY_SET.has(key)) continue;
		const typed = key;
		await sql`
          insert into site_content (key, value) values (${typed}, ${IMAGE_KEYS.has(typed) ? cleanMedia(String(item?.value ?? "")) : text(item?.value, 2e4)})
          on conflict (key) do update set value = excluded.value
        `;
		imported.site_content += 1;
	}
	if (Array.isArray(data.projects)) for (const row of data.projects.slice(0, 200)) {
		const item = row;
		const title = text(item?.title, 180).trim();
		if (!title) continue;
		const category = CATEGORY_SET.has(String(item.category)) ? String(item.category) : "Expérimentations";
		const status = STATE_SET.has(String(item.status)) ? String(item.status) : "Hypothèse";
		const size = SIZE_SET.has(String(item.size)) ? String(item.size) : "square";
		const year = text(item.year, 8).trim() || String((/* @__PURE__ */ new Date()).getFullYear());
		const description = text(item.description, 4e3);
		let image = "";
		try {
			image = cleanMedia(text(item.image_url, 2e6));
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
		const existing = await sql`select id from projects where slug = ${wanted} limit 1`;
		if (existing[0]) await sql`
            update projects set
              title = ${title}, category = ${category}, year = ${year}, status = ${status},
              image_url = ${image}, description = ${description}, content = ${JSON.stringify(content)}::jsonb,
              size = ${size}, featured = ${Boolean(item.featured)}, published = ${Boolean(item.published)}
            where id = ${existing[0].id}
          `;
		else {
			const slug = await uniqueSlug(wanted);
			const orderRows = await sql`select coalesce(max(sort_order), 0) + 1 as next from projects`;
			await sql`
            insert into projects (slug, title, category, year, status, image_url, description, content, size, featured, published, sort_order)
            values (${slug}, ${title}, ${category}, ${year}, ${status}, ${image}, ${description}, ${JSON.stringify(content)}::jsonb, ${size}, ${Boolean(item.featured)}, ${Boolean(item.published)}, ${Number(orderRows[0]?.next ?? 1)})
          `;
		}
		imported.projects += 1;
	}
	if (Array.isArray(data.journal)) for (const row of data.journal.slice(0, 400)) {
		const item = row;
		const title = text(item?.title, 180).trim();
		const body = text(item?.body, 2e4).trim();
		if (!title || !body) continue;
		const created = iso(item.created_at);
		if ((await sql`select id from journal where title = ${title} and created_at = ${created}::timestamptz limit 1`).length) continue;
		let image = "";
		try {
			image = cleanMedia(text(item.image_url, 2e6));
		} catch {
			image = "";
		}
		await sql`
          insert into journal (title, body, image_url, published, created_at)
          values (${title}, ${body}, ${image}, ${Boolean(item.published)}, ${created}::timestamptz)
        `;
		imported.journal += 1;
	}
	return {
		ok: true,
		imported
	};
});
var exportArchive_createServerFn_handler = createServerRpc({
	id: "12e30c0896f9ae607c7fa33631a9906811773c9a162141498fbe13e9eab01f83",
	name: "exportArchive",
	filename: "src/lib/atelier/server.ts"
}, (opts) => exportArchive.__executeServer(opts));
var exportArchive = createServerFn({ method: "GET" }).middleware([ownerMiddleware]).handler(exportArchive_createServerFn_handler, async () => {
	const [projects, journal, content] = await Promise.all([
		readProjects(false),
		readJournal(false),
		readContent()
	]);
	return {
		projects,
		journal,
		site_content: Object.entries(content).map(([key, value]) => ({
			key,
			value
		})),
		exported_at: (/* @__PURE__ */ new Date()).toISOString()
	};
});
export { deleteContribution_createServerFn_handler, deleteJournal_createServerFn_handler, deleteProject_createServerFn_handler, exportArchive_createServerFn_handler, getAtelierBundle_createServerFn_handler, getProjectBySlug_createServerFn_handler, getPublicSite_createServerFn_handler, importArchive_createServerFn_handler, reorderProjects_createServerFn_handler, saveContents_createServerFn_handler, saveJournal_createServerFn_handler, saveProject_createServerFn_handler, sendContribution_createServerFn_handler, setContributionRead_createServerFn_handler };
