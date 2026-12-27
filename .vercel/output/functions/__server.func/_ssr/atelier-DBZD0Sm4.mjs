import { o as __toESM } from "../_runtime.mjs";
import { Kt as require_react, b as require_jsx_runtime, v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Save, f as ArrowUpRight, o as Plus, r as Trash2, s as Pencil, t as X, u as Download } from "../_libs/lucide-react.mjs";
import { a as OWNER_EMAIL, c as STATUS_CLASS, l as TEXT_KEYS, o as SIZES, p as isOwnerEmail, r as HERO_KEYS, s as STATES, t as CATEGORIES } from "./guard-C6-A7foo.mjs";
import { a as deleteJournal, c as getAtelierBundle, d as saveContents, f as saveJournal, h as setContributionRead, i as deleteContribution, l as importArchive, o as deleteProject, p as saveProject, s as exportArchive, u as reorderProjects } from "./router-BNLFzAUd.mjs";
import { n as UserButton, t as SignInGate } from "./gates-DgGBhsJO.mjs";
import { t as HeroBlock } from "./hero-BOMSn3hN.mjs";
import { a as useCurrentUserState, n as errorText, r as formatDate, t as compressImage } from "./media-DF7340hw.mjs";
import { r as signIn } from "./client-LM-FwMph.mjs";
import { a as hasGateSessionMarker } from "./server-D4ga6k34.mjs";
// node_modules/.nitro/vite/services/ssr/assets/atelier-DBZD0Sm4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TABS = [
	["hero", "Hero"],
	["projets", "Projets"],
	["journal", "Journal"],
	["textes", "Textes"],
	["visuels", "Visuels"],
	["messages", "Messages"],
	["sauvegarde", "Sauvegarde"]
];
var emptyProject = () => ({
	title: "",
	slug: "",
	category: "Expérimentations",
	year: String((/* @__PURE__ */ new Date()).getFullYear()),
	status: "Hypothèse",
	image_url: "",
	description: "",
	size: "square",
	featured: false,
	published: false,
	content: {}
});
var field = "mt-2 w-full border-b border-noir/20 bg-transparent py-3 text-base tracking-normal text-noir outline-none focus:border-mint";
function AtelierStudio() {
	const [bundle, setBundle] = (0, import_react.useState)(null);
	const [tab, setTab] = (0, import_react.useState)("hero");
	const [notice, setNotice] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [hero, setHero] = (0, import_react.useState)({});
	const [projectDraft, setProjectDraft] = (0, import_react.useState)(null);
	const [journalDraft, setJournalDraft] = (0, import_react.useState)(null);
	const [textKey, setTextKey] = (0, import_react.useState)(TEXT_KEYS[0]);
	const [textValue, setTextValue] = (0, import_react.useState)("");
	const [format, setFormat] = (0, import_react.useState)("square");
	const [socialId, setSocialId] = (0, import_react.useState)("");
	const [exportData, setExportData] = (0, import_react.useState)("");
	const load = async () => {
		const next = await getAtelierBundle();
		setBundle(next);
		setHero(Object.fromEntries(HERO_KEYS.map((key) => [key, next.content[key] ?? ""])));
		setTextValue(next.content[textKey] ?? "");
		return next;
	};
	(0, import_react.useEffect)(() => {
		load().catch((error) => setNotice(errorText(error)));
	}, []);
	const run = async (action, ok) => {
		setBusy(true);
		setNotice("");
		try {
			await action();
			setNotice(ok);
			await load();
		} catch (error) {
			setNotice(errorText(error));
		} finally {
			setBusy(false);
		}
	};
	const onImage = async (file, apply) => {
		setBusy(true);
		try {
			apply(await compressImage(file));
		} catch (error) {
			setNotice(errorText(error));
		} finally {
			setBusy(false);
		}
	};
	if (!bundle) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-screen place-items-center bg-papier",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker text-gris",
			children: notice || "Ouverture de l’atelier…"
		})
	});
	const previewContent = {
		...bundle.content,
		...hero
	};
	const move = (index, dir) => {
		const ids = bundle.projects.map((project) => project.id);
		const next = index + dir;
		if (next < 0 || next >= ids.length) return;
		const copy = [...ids];
		[copy[index], copy[next]] = [copy[next], copy[index]];
		run(() => reorderProjects({ data: copy }), "Ordre enregistré.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-papier text-noir",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-30 border-b border-noir/10 bg-blanc",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "shell flex h-16 items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "text-sm font-bold tracking-tight",
						children: ["AIME® ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-normal text-gris",
							children: "/ Atelier"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden kicker text-mint sm:inline",
							children: "Compte autorisé"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "shell grid md:grid-cols-[200px_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "border-b border-noir/10 py-6 md:min-h-[calc(100vh-4rem)] md:border-b-0 md:border-r md:py-8 md:pr-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-4 kicker text-gris",
						children: "Atelier privé"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex gap-2 overflow-x-auto md:flex-col",
						children: TABS.map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTab(id),
							className: `h-11 shrink-0 px-3 text-left text-sm ${tab === id ? "bg-noir text-blanc" : "text-gris hover:bg-noir/5"}`,
							children: label
						}, id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "min-w-0 py-8 md:py-10 md:pl-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-8 flex flex-wrap items-end justify-between gap-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "kicker text-gris",
									children: "Seul votre compte Google"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "mt-2 text-display",
									children: tab === "hero" ? "Le premier écran." : tab === "projets" ? "Les explorations." : tab === "journal" ? "Le journal." : tab === "textes" ? "Textes & manifeste." : tab === "visuels" ? "Visuels." : tab === "messages" ? "Messages privés." : "Sauvegarde."
								})] }),
								tab === "projets" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setProjectDraft(emptyProject()),
									className: "flex h-12 items-center gap-2 bg-noir px-4 kicker text-blanc",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 14 }), " Nouveau projet"]
								}),
								tab === "journal" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setJournalDraft({
										title: "",
										body: "",
										image_url: "",
										published: false,
										project_id: null
									}),
									className: "flex h-12 items-center gap-2 bg-noir px-4 kicker text-blanc",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 14 }), " Nouvelle note"]
								})
							]
						}),
						notice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-6 flex items-start justify-between gap-4 border-l-2 border-mint bg-blanc px-4 py-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: notice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Fermer",
								onClick: () => setNotice(""),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 15 })
							})]
						}),
						tab === "hero" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-8 xl:grid-cols-[minmax(0,28rem)_1fr]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "border border-noir/10 bg-blanc p-6",
								onSubmit: (event) => {
									event.preventDefault();
									run(() => saveContents({ data: HERO_KEYS.map((key) => ({
										key,
										value: hero[key] ?? ""
									})) }), "Hero enregistré. Il est en ligne.");
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm leading-relaxed text-gris",
										children: "Titre, accroche, rôle, question et image du premier écran. L’aperçu à droite reprend la composition du site."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-6 block kicker",
										children: ["Titre", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											value: hero.hero_title ?? "",
											onChange: (e) => setHero({
												...hero,
												hero_title: e.target.value
											}),
											rows: 3,
											className: field
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-5 block kicker",
										children: ["Accroche", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											value: hero.hero_subtitle ?? "",
											onChange: (e) => setHero({
												...hero,
												hero_subtitle: e.target.value
											}),
											rows: 2,
											className: field
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-5 block kicker",
										children: ["Rôle", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: hero.hero_role ?? "",
											onChange: (e) => setHero({
												...hero,
												hero_role: e.target.value
											}),
											className: field
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-5 block kicker",
										children: ["Question", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											value: hero.hero_question ?? "",
											onChange: (e) => setHero({
												...hero,
												hero_question: e.target.value
											}),
											rows: 3,
											className: field
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-5 block kicker",
										children: ["Image du hero", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: "image/*",
											className: "mt-3 block text-sm normal-case tracking-normal",
											onChange: (e) => {
												const file = e.target.files?.[0];
												if (file) onImage(file, (url) => setHero((current) => ({
													...current,
													hero_image: url
												})));
											}
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-4 block kicker",
										children: ["ou URL https", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: hero.hero_image?.startsWith("data:") ? "" : hero.hero_image ?? "",
											onChange: (e) => setHero({
												...hero,
												hero_image: e.target.value
											}),
											placeholder: "https://",
											className: field
										})]
									}),
									hero.hero_image && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4 flex items-center gap-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: hero.hero_image,
											alt: "",
											className: "h-20 w-32 object-cover"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-sm underline",
											onClick: () => setHero({
												...hero,
												hero_image: ""
											}),
											children: "Retirer l’image"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										disabled: busy,
										className: "mt-8 flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { size: 14 }), " Enregistrer le hero"]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-hidden border border-noir/10 bg-noir",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroBlock, {
									content: previewContent,
									framed: true
								})
							})]
						}),
						tab === "projets" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [bundle.projects.map((project, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "grid gap-4 border border-noir/10 bg-blanc p-4 md:grid-cols-[7rem_1fr_auto] md:items-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "ratio-wide overflow-hidden bg-voile",
										children: project.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: project.image_url,
											alt: "",
											className: "h-full w-full object-cover"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "font-medium",
												children: project.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-2 w-2 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}` }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "kicker text-gris",
												children: project.category
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-sm text-gris",
										children: [
											project.status,
											" · ",
											project.year,
											" · ",
											project.published ? "Publié" : "Brouillon"
										]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 text-gris",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "grid h-11 w-11 place-items-center",
												disabled: index === 0,
												"aria-label": "Remonter",
												onClick: () => move(index, -1),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
													className: "-rotate-45",
													size: 16
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "grid h-11 w-11 place-items-center",
												disabled: index === bundle.projects.length - 1,
												"aria-label": "Descendre",
												onClick: () => move(index, 1),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
													className: "rotate-45",
													size: 16
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "grid h-11 w-11 place-items-center",
												"aria-label": "Modifier",
												onClick: () => setProjectDraft({
													...project,
													content: project.content || {}
												}),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { size: 16 })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "grid h-11 w-11 place-items-center",
												"aria-label": "Supprimer",
												onClick: () => {
													if (!confirm("Supprimer définitivement ce projet ?")) return;
													run(() => deleteProject({ data: project.id }), "Projet supprimé.");
												},
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { size: 16 })
											})
										]
									})
								]
							}, project.id)), bundle.projects.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "py-12 text-sm text-gris",
								children: "Aucun projet. Ajoutez une première piste."
							})]
						}),
						tab === "journal" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: bundle.journal.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "flex flex-wrap items-start justify-between gap-4 border border-noir/10 bg-blanc p-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "kicker text-gris",
										children: [
											formatDate(entry.created_at),
											" · ",
											entry.published ? "Publié" : "Brouillon"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "mt-2 text-xl",
										children: entry.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 max-w-2xl text-sm text-gris",
										children: entry.body
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "grid h-11 w-11 place-items-center",
										"aria-label": "Modifier",
										onClick: () => setJournalDraft(entry),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { size: 16 })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "grid h-11 w-11 place-items-center",
										"aria-label": "Supprimer",
										onClick: () => {
											if (!confirm("Supprimer cette note ?")) return;
											run(() => deleteJournal({ data: entry.id }), "Note supprimée.");
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { size: 16 })
									})]
								})]
							}, entry.id))
						}),
						tab === "textes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-3xl border border-noir/10 bg-blanc p-6 md:p-9",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-gris",
									children: "Manifeste, portrait et invitation. Le hero se modifie dans son propre onglet."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "mt-6 block kicker",
									children: ["Bloc", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: textKey,
										onChange: (e) => {
											setTextKey(e.target.value);
											setTextValue(bundle.content[e.target.value] ?? "");
										},
										className: field,
										children: TEXT_KEYS.map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: key,
											children: key.replaceAll("_", " ")
										}, key))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: textValue,
									onChange: (e) => setTextValue(e.target.value),
									rows: 14,
									className: "mt-5 w-full border border-noir/15 bg-papier p-4 text-sm leading-relaxed outline-none focus:border-mint"
								}),
								textKey === "portrait_image" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "mt-4 block kicker",
									children: ["Importer un portrait", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/*",
										className: "mt-2 block text-sm normal-case tracking-normal",
										onChange: (e) => {
											const file = e.target.files?.[0];
											if (file) onImage(file, setTextValue);
										}
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busy,
									onClick: () => void run(() => saveContents({ data: [{
										key: textKey,
										value: textValue
									}] }), "Texte enregistré."),
									className: "mt-5 flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { size: 14 }), " Enregistrer"]
								})
							]
						}),
						tab === "visuels" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-8 md:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "border border-noir/10 bg-blanc p-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "kicker text-gris",
										children: "Visuel de partage"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "mt-3 text-2xl tracking-tight",
										children: "Une image, une idée."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-6 block kicker",
										children: ["Projet", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: socialId,
											onChange: (e) => setSocialId(e.target.value ? Number(e.target.value) : ""),
											className: field,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Recherche ouverte"
											}), bundle.projects.map((project) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: project.id,
												children: project.title
											}, project.id))]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "mt-5 block kicker",
										children: ["Format", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: format,
											onChange: (e) => setFormat(e.target.value),
											className: field,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "square",
													children: "Carré · 1080 × 1080"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "portrait",
													children: "Portrait · 1080 × 1350"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "story",
													children: "Story · 1080 × 1920"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "landscape",
													children: "Paysage · 1200 × 630"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											const sizes = {
												square: [1080, 1080],
												portrait: [1080, 1350],
												story: [1080, 1920],
												landscape: [1200, 630]
											};
											const canvas = document.createElement("canvas");
											[canvas.width, canvas.height] = sizes[format] ?? sizes.square;
											const ctx = canvas.getContext("2d");
											if (!ctx) return;
											const chosen = bundle.projects.find((project) => project.id === socialId);
											ctx.fillStyle = "#0A0A0A";
											ctx.fillRect(0, 0, canvas.width, canvas.height);
											ctx.fillStyle = "#61E9C8";
											ctx.fillRect(64, 80, 58, 4);
											ctx.fillStyle = "#F7F7F5";
											ctx.font = "700 72px Outfit, sans-serif";
											const words = (chosen?.title || "RECHERCHE OUVERTE").split(" ");
											let y = canvas.height * .46;
											let line = "";
											for (const word of words) {
												const trial = line ? `${line} ${word}` : word;
												if (ctx.measureText(trial).width > canvas.width - 128) {
													ctx.fillText(line, 64, y);
													line = word;
													y += 86;
												} else line = trial;
											}
											if (line) ctx.fillText(line, 64, y);
											ctx.fillStyle = "#61E9C8";
											ctx.font = "24px Outfit, sans-serif";
											ctx.fillText(chosen?.category || "AIME® · RECHERCHE OUVERTE", 64, canvas.height - 110);
											ctx.fillStyle = "#F7F7F5";
											ctx.font = "18px Outfit, sans-serif";
											ctx.fillText("Matthieu Lecointre  ·  lemondeaime.com", 64, canvas.height - 68);
											const link = document.createElement("a");
											link.download = `aime-visuel-${format}.png`;
											link.href = canvas.toDataURL("image/png");
											link.click();
										},
										className: "mt-7 flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { size: 15 }), " Exporter PNG"]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid min-h-72 place-items-end bg-noir p-8 text-blanc",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kicker text-mint",
											children: "AIME®"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-8 text-4xl font-bold leading-none tracking-tight",
											children: bundle.projects.find((project) => project.id === socialId)?.title || bundle.projects[0]?.title || "RECHERCHE OUVERTE"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-8 kicker text-blanc/50",
											children: "Matthieu Lecointre"
										})
									]
								})
							})]
						}),
						tab === "messages" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-2xl text-sm text-gris",
								children: "Ces messages viennent du formulaire public. Ils ne sont jamais affichés sur le site."
							}), bundle.contributions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "border border-noir/10 bg-blanc p-8 text-sm text-gris",
								children: "Aucun message pour l’instant."
							}) : bundle.contributions.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "border border-noir/10 bg-blanc p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-start justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "kicker text-gris",
											children: [
												formatDate(item.created_at),
												" · ",
												item.read ? "Lu" : "Nouveau"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "mt-2 text-lg",
											children: [
												item.name,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-sm font-normal text-gris",
													children: ["/ ", item.email]
												})
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-4 text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "underline",
												onClick: () => void run(() => setContributionRead({ data: {
													id: item.id,
													read: !item.read
												} }), "Message mis à jour."),
												children: item.read ? "Marquer nouveau" : "Marquer lu"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "text-gris underline",
												onClick: () => {
													if (!confirm("Supprimer ce message ?")) return;
													run(() => deleteContribution({ data: item.id }), "Message supprimé.");
												},
												children: "Supprimer"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-3 text-sm text-gris",
										children: [item.skill, item.project ? ` · ${item.project}` : ""]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 whitespace-pre-line text-sm leading-relaxed",
										children: item.message
									})
								]
							}, item.id))]
						}),
						tab === "sauvegarde" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-3xl border border-noir/10 bg-blanc p-7",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm leading-relaxed text-gris",
									children: "Export du hero, des textes, des projets et du journal. Les messages privés ne sont pas inclus."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void run(async () => {
										const data = await exportArchive();
										setExportData(JSON.stringify(data, null, 2));
									}, "Export prêt."),
									className: "mt-6 flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { size: 14 }), " Préparer un export"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "mt-6 block text-sm text-gris",
									children: ["Importer une sauvegarde JSON", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "application/json,.json",
										className: "mt-2 block text-sm",
										onChange: (e) => {
											const file = e.target.files?.[0];
											if (!file) return;
											run(async () => {
												const parsed = JSON.parse(await file.text());
												const result = await importArchive({ data: parsed });
												setNotice(`Import fusionné : projets ${result.imported.projects}, journal ${result.imported.journal}, textes ${result.imported.site_content}.`);
											}, "Import terminé.");
										}
									})]
								}),
								exportData && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									readOnly: true,
									value: exportData,
									rows: 12,
									className: "mt-5 w-full border border-noir/15 bg-papier p-3 font-mono text-xs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const blob = new Blob([exportData], { type: "application/json" });
										const link = document.createElement("a");
										link.href = URL.createObjectURL(blob);
										link.download = `aime-export-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
										link.click();
										URL.revokeObjectURL(link.href);
									},
									className: "mt-3 flex h-11 items-center gap-2 border border-noir/30 px-4 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { size: 14 }), " Télécharger le JSON"]
								})] })
							]
						})
					]
				})]
			}),
			projectDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				className: "fixed inset-0 z-50 overflow-y-auto bg-noir/60 p-4 md:p-10",
				onSubmit: (event) => {
					event.preventDefault();
					run(async () => {
						await saveProject({ data: projectDraft });
						setProjectDraft(null);
					}, "Projet enregistré.");
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl bg-blanc p-6 md:p-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-6 flex items-start justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "kicker text-gris",
								children: projectDraft.id ? "Modifier" : "Créer"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 text-3xl font-semibold tracking-tight",
								children: projectDraft.title || "Nouveau projet"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Fermer",
								onClick: () => setProjectDraft(null),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 md:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "kicker",
									children: ["Titre", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										value: projectDraft.title,
										onChange: (e) => setProjectDraft({
											...projectDraft,
											title: e.target.value
										}),
										className: field
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "kicker",
									children: ["Slug", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: projectDraft.slug,
										onChange: (e) => setProjectDraft({
											...projectDraft,
											slug: e.target.value
										}),
										className: field
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "kicker",
									children: ["Catégorie", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: projectDraft.category,
										onChange: (e) => setProjectDraft({
											...projectDraft,
											category: e.target.value
										}),
										className: field,
										children: CATEGORIES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: item }, item))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "kicker",
									children: ["État", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: projectDraft.status,
										onChange: (e) => setProjectDraft({
											...projectDraft,
											status: e.target.value
										}),
										className: field,
										children: STATES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: item }, item))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "kicker",
									children: ["Année", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: projectDraft.year,
										onChange: (e) => setProjectDraft({
											...projectDraft,
											year: e.target.value
										}),
										className: field
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "kicker",
									children: ["Format", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: projectDraft.size,
										onChange: (e) => setProjectDraft({
											...projectDraft,
											size: e.target.value
										}),
										className: field,
										children: SIZES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: item }, item))
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-5 block kicker",
							children: ["Présentation", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: projectDraft.description,
								onChange: (e) => setProjectDraft({
									...projectDraft,
									description: e.target.value
								}),
								rows: 3,
								className: field
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-5 block kicker",
							children: ["Image", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "image/*",
								className: "mt-2 block text-sm normal-case tracking-normal",
								onChange: (e) => {
									const file = e.target.files?.[0];
									if (file) onImage(file, (url) => setProjectDraft((current) => current ? {
										...current,
										image_url: url
									} : current));
								}
							})]
						}),
						projectDraft.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex items-center gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: projectDraft.image_url,
								alt: "",
								className: "h-20 w-28 object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-sm underline",
								onClick: () => setProjectDraft({
									...projectDraft,
									image_url: ""
								}),
								children: "Retirer"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 grid gap-4 md:grid-cols-2",
							children: [
								["context", "Contexte"],
								["process", "Hypothèse & processus"],
								["mechanism", "Mécanisme"],
								["limits", "Limites"],
								["next", "Prochaines étapes"],
								["skills", "Compétences"]
							].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "kicker",
								children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: projectDraft.content[key] ?? "",
									onChange: (e) => setProjectDraft({
										...projectDraft,
										content: {
											...projectDraft.content,
											[key]: e.target.value
										}
									}),
									rows: 3,
									className: field
								})]
							}, key))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-4 block kicker",
							children: ["Lien prototype https", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: projectDraft.content.link ?? "",
								onChange: (e) => setProjectDraft({
									...projectDraft,
									content: {
										...projectDraft.content,
										link: e.target.value
									}
								}),
								className: field
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex flex-wrap gap-5 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: projectDraft.featured,
									onChange: (e) => setProjectDraft({
										...projectDraft,
										featured: e.target.checked
									})
								}), "Mettre en avant"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: projectDraft.published,
									onChange: (e) => setProjectDraft({
										...projectDraft,
										published: e.target.checked
									})
								}), "Publier"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex justify-end gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setProjectDraft(null),
								className: "h-12 px-4 text-sm",
								children: "Annuler"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								disabled: busy,
								className: "flex h-12 items-center gap-2 bg-noir px-5 kicker text-blanc disabled:opacity-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { size: 14 }), " Enregistrer"]
							})]
						})
					]
				})
			}),
			journalDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				className: "fixed inset-0 z-50 grid place-items-center bg-noir/60 p-4",
				onSubmit: (event) => {
					event.preventDefault();
					run(async () => {
						await saveJournal({ data: {
							id: journalDraft.id,
							title: journalDraft.title,
							body: journalDraft.body,
							image_url: journalDraft.image_url,
							project_id: journalDraft.project_id,
							published: journalDraft.published
						} });
						setJournalDraft(null);
					}, "Note enregistrée.");
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xl bg-blanc p-7",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-5 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-2xl",
								children: "Note de journal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Fermer",
								onClick: () => setJournalDraft(null),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							required: true,
							value: journalDraft.title ?? "",
							onChange: (e) => setJournalDraft({
								...journalDraft,
								title: e.target.value
							}),
							placeholder: "Titre",
							className: "mb-4 w-full border-b border-noir/20 bg-transparent py-3 text-lg outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							required: true,
							value: journalDraft.body ?? "",
							onChange: (e) => setJournalDraft({
								...journalDraft,
								body: e.target.value
							}),
							placeholder: "Note",
							rows: 6,
							className: "w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: journalDraft.image_url ?? "",
							onChange: (e) => setJournalDraft({
								...journalDraft,
								image_url: e.target.value
							}),
							placeholder: "URL image https, facultatif",
							className: "mt-4 w-full border-b border-noir/20 bg-transparent py-3 text-sm outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: journalDraft.project_id ?? "",
							onChange: (e) => setJournalDraft({
								...journalDraft,
								project_id: e.target.value ? Number(e.target.value) : null
							}),
							className: "mt-4 w-full border-b border-noir/20 bg-transparent py-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Relier à un projet (facultatif)"
							}), bundle.projects.map((project) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: project.id,
								children: project.title
							}, project.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-5 flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: Boolean(journalDraft.published),
								onChange: (e) => setJournalDraft({
									...journalDraft,
									published: e.target.checked
								})
							}), "Publier cette note"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: busy,
							className: "mt-6 h-12 bg-noir px-5 kicker text-blanc disabled:opacity-50",
							children: "Enregistrer"
						})
					]
				})
			})
		]
	});
}
var subscribe = () => () => {};
function GoogleButton() {
	const [error, setError] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		disabled: pending,
		onClick: () => {
			setPending(true);
			setError("");
			signIn("grok-google", { callbackURL: "/atelier" }).catch((err) => {
				setError(errorText(err));
				setPending(false);
			});
		},
		className: "flex h-12 w-full items-center justify-center bg-blanc kicker text-noir disabled:opacity-60",
		children: pending ? "Ouverture de Google…" : "Continuer avec Google"
	}), error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		className: "mt-3 text-sm text-rose",
		children: error
	})] });
}
function GateFrame({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen bg-noir px-6 py-10 text-blanc",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-lg flex-col justify-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "kicker text-blanc/50",
				children: "AIME® / retour au site"
			}), children]
		})
	});
}
function Locked() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GateFrame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-16 kicker text-mint",
			children: "Atelier privé"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-5 text-display",
			children: "Seul un compte peut entrer."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-5 max-w-md text-base leading-relaxed text-blanc/65",
			children: [
				"L’atelier n’est plus public. Il s’ouvre uniquement avec le compte Google ",
				OWNER_EMAIL,
				". Les recherches restent lisibles par tout le monde."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleButton, {})
		})
	] });
}
function Denied({ email }) {
	const gate = (0, import_react.useSyncExternalStore)(subscribe, hasGateSessionMarker, () => false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GateFrame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-16 kicker text-mint",
			children: "Accès refusé"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-5 text-display",
			children: "Ce compte n’est pas l’atelier."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-5 max-w-md text-base leading-relaxed text-blanc/65",
			children: [
				"Connecté en tant que ",
				email || "un autre compte",
				". Seul ",
				OWNER_EMAIL,
				" peut modifier le hero, les projets et le journal.",
				gate ? "" : " Déconnectez-vous, puis revenez avec ce compte Google."
			]
		})
	] });
}
function AtelierRoute() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center bg-noir text-blanc",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker text-blanc/55",
			children: "Vérification du compte…"
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked, {}),
		children: isOwnerEmail(user?.primaryEmail) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AtelierStudio, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Denied, { email: user?.primaryEmail ?? null })
	});
}
export { AtelierRoute as component };
