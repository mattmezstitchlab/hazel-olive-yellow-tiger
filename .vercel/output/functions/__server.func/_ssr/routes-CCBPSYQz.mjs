import { o as __toESM } from "../_runtime.mjs";
import { Kt as require_react, b as require_jsx_runtime, v as Link, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { d as ChevronDown, f as ArrowUpRight, s as Pencil, t as X } from "../_libs/lucide-react.mjs";
import { c as STATUS_CLASS, n as CONTENT_KEYS, p as isOwnerEmail, t as CATEGORIES } from "./guard-C6-A7foo.mjs";
import { d as saveContents, m as sendContribution, r as Route$4 } from "./router-BNLFzAUd.mjs";
import { a as useCurrentUserState, n as errorText, r as formatDate } from "./media-DF7340hw.mjs";
import { n as SiteHeader, t as SiteFooter } from "./chrome-Bc0li3k6.mjs";
import { t as HeroBlock } from "./hero-BOMSn3hN.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-CCBPSYQz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SIZE_CLASS = {
	wide: "md:col-span-8",
	portrait: "md:col-span-4",
	square: "md:col-span-6",
	full: "md:col-span-12",
	small: "md:col-span-4"
};
var RATIO = {
	wide: "ratio-wide",
	portrait: "ratio-portrait",
	square: "ratio-square",
	full: "ratio-full",
	small: "ratio-square"
};
function Tile({ project, index }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/projet/$slug",
		params: { slug: project.slug },
		className: `group block text-left ${SIZE_CLASS[project.size] ?? "md:col-span-6"} ${index % 3 === 1 ? "md:mt-16" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `relative overflow-hidden bg-voile ${RATIO[project.size] ?? "ratio-square"}`,
			children: [project.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: project.image_url,
				alt: "",
				className: "h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-full items-center justify-center px-6 text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-3xl font-light tracking-tight text-noir/25 md:text-5xl",
					children: project.title
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute left-4 top-4 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-blanc px-3 py-1.5 kicker",
					children: project.category
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `h-2 w-2 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}`,
					title: project.status
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 flex items-start justify-between gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-xl font-medium tracking-tight md:text-2xl",
				children: project.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 kicker text-gris",
				children: [
					project.status,
					" · ",
					project.year
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
				className: "mt-1 shrink-0 text-gris transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
				size: 18
			})]
		})]
	});
}
function Landing({ site }) {
	const router = useRouter();
	const { user, isPending } = useCurrentUserState();
	const owner = !isPending && isOwnerEmail(user?.primaryEmail);
	const [filter, setFilter] = (0, import_react.useState)("Tout");
	const [showFull, setShowFull] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [key, setKey] = (0, import_react.useState)("");
	const [value, setValue] = (0, import_react.useState)("");
	const [notice, setNotice] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		email: "",
		skill: "",
		project: "",
		message: "",
		consent: false
	});
	const [formStatus, setFormStatus] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const content = site.content;
	const visible = (0, import_react.useMemo)(() => site.projects.filter((project) => filter === "Tout" || project.category === filter), [site.projects, filter]);
	const manifesto = content.manifesto || "";
	const excerpt = manifesto.split("\n\n").slice(0, 3).join("\n\n");
	const openEdit = (next) => {
		if (!owner || !editing) return;
		if (!CONTENT_KEYS.includes(next)) return;
		setKey(next);
		setValue(content[next] ?? "");
		setNotice("");
	};
	const saveInline = async () => {
		setBusy(true);
		setNotice("");
		try {
			await saveContents({ data: [{
				key,
				value
			}] });
			setKey("");
			await router.invalidate();
		} catch (error) {
			setNotice(errorText(error));
		} finally {
			setBusy(false);
		}
	};
	const send = async (event) => {
		event.preventDefault();
		setBusy(true);
		setFormStatus("");
		try {
			await sendContribution({ data: {
				...form,
				consent: true
			} });
			setFormStatus("Merci. Votre message a bien été transmis, et reste privé.");
			setForm({
				name: "",
				email: "",
				skill: "",
				project: "",
				message: "",
				consent: false
			});
		} catch (error) {
			setFormStatus(errorText(error));
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: editing ? "editing" : "",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, { tone: "light" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroBlock, {
						content,
						editing,
						onEdit: owner && editing ? openEdit : void 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						id: "manifeste",
						className: "scroll-mt-20 py-24 md:py-36",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "shell",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-14 md:grid-cols-12",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "md:col-span-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kicker text-gris",
											children: "01 / Manifeste"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-8",
											children: content.portrait_image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: content.portrait_image,
												alt: "Portrait de Matthieu Lecointre",
												className: "edit-target ratio-portrait w-full object-cover grayscale",
												onClick: () => openEdit("portrait_image")
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "edit-target flex ratio-portrait w-full items-end bg-voile p-5",
												onClick: () => openEdit("portrait_image"),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "kicker text-gris",
													children: "Portrait à ajouter dans l’atelier"
												})
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-3 kicker text-gris",
											children: "Matthieu Lecointre — recherche en cours"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "md:col-span-8 md:col-start-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "edit-target text-display max-w-4xl whitespace-pre-line",
											onClick: () => openEdit("manifesto_title"),
											children: content.manifesto_title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-10 max-w-2xl text-base leading-relaxed text-encre md:columns-2 md:text-sm md:leading-7",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "whitespace-pre-line",
												children: showFull ? manifesto : excerpt
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "mt-7 inline-flex items-center gap-3 border-b border-noir pb-2 kicker",
											onClick: () => setShowFull((v) => !v),
											children: [showFull ? "Lire moins" : "Lire le manifeste intégral", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
												size: 14,
												className: showFull ? "rotate-180" : ""
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
											className: "mt-16 border-l border-noir pl-5 md:mt-24 md:pl-8",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "edit-target max-w-4xl whitespace-pre-line text-3xl font-light leading-tight tracking-tight md:text-5xl",
												onClick: () => openEdit("manifesto_quote"),
												children: content.manifesto_quote
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("cite", {
												className: "mt-6 block kicker text-gris not-italic",
												children: "Notes de recherche, AIME"
											})]
										})
									]
								})]
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						id: "explorations",
						className: "scroll-mt-20 bg-papier py-24 md:py-36",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "shell",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col justify-between gap-8 md:flex-row md:items-end",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kicker text-gris",
										children: "02 / Recherches en cours"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "mt-5 text-xxl",
										children: [
											"Ce que",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", { className: "hidden md:block" }),
											" j’explore."
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "max-w-xs text-sm leading-relaxed text-gris",
										children: "Des hypothèses, des essais, des idées qui prennent forme. Rien n’est définitif — tout peut être questionné."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-12 flex flex-wrap gap-x-5 gap-y-3 border-y border-noir/15 py-4",
									children: ["Tout", ...CATEGORIES].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setFilter(item),
										className: `kicker ${filter === item ? "text-noir" : "text-gris"}`,
										children: [item, filter === item && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-1 text-mint",
											children: "●"
										})]
									}, item))
								}),
								visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "py-16 text-sm text-gris",
									children: "Aucune recherche publiée dans cette catégorie."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-12 grid grid-cols-1 gap-x-5 gap-y-14 md:grid-cols-12 md:gap-y-20",
									children: visible.map((project, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
										project,
										index
									}, project.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-12 text-sm leading-relaxed text-gris",
									children: "Les sujets présentés sont des pistes de recherche. Leur état est indiqué sans présumer de leur réalisation."
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						id: "journal",
						className: "scroll-mt-20 py-24 md:py-36",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "shell",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-8 md:grid-cols-12",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "md:col-span-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kicker text-gris",
										children: "03 / Carnet vivant"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "mt-5 text-xxl",
										children: [
											"Journal",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											"de recherche."
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "max-w-sm text-lg leading-relaxed md:col-span-5 md:col-start-8",
									children: "Des fragments, des intuitions et des étapes intermédiaires. La recherche comme œuvre ouverte."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-14 border-t border-noir/15",
								children: site.journal.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "py-12 text-sm text-gris",
									children: "Le carnet s’écrit. Les nouvelles notes apparaîtront ici."
								}) : site.journal.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "grid gap-4 border-b border-noir/15 py-7 md:grid-cols-12",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
											className: "kicker text-gris md:col-span-3",
											children: formatDate(entry.created_at)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "md:col-span-6",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-xl tracking-tight",
												children: entry.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-3 whitespace-pre-line text-sm leading-relaxed text-gris",
												children: entry.body
											})]
										}),
										entry.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: entry.image_url,
											alt: "",
											className: "ratio-wide w-full object-cover md:col-span-3"
										})
									]
								}, entry.id))
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						id: "participer",
						className: "scroll-mt-20 bg-noir py-24 text-blanc md:py-36",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "shell grid gap-12 md:grid-cols-12",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "md:col-span-7",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kicker text-blanc/50",
										children: "04 / À plusieurs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "edit-target mt-8 whitespace-pre-line text-xxl",
										onClick: () => openEdit("participation_title"),
										children: content.participation_title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "edit-target mt-8 max-w-xl text-lg font-light leading-relaxed text-blanc/70",
										onClick: () => openEdit("participation_intro"),
										children: content.participation_intro
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-14 grid grid-cols-2 gap-5 border-t border-blanc/20 pt-6",
										children: [
											"Partager une problématique",
											"Tester un prototype",
											"Apporter une compétence",
											"Proposer une collaboration"
										].map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "mb-3 block kicker text-mint",
												children: ["0", index + 1]
											}), item]
										}, item))
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: (event) => void send(event),
								className: "space-y-4 md:col-span-4 md:col-start-9 md:pt-10",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "kicker text-blanc/50",
										children: "Une idée, une question, un geste ?"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										value: form.name,
										onChange: (e) => setForm({
											...form,
											name: e.target.value
										}),
										placeholder: "Nom",
										className: "w-full border-b border-blanc/30 bg-transparent py-3 text-sm outline-none placeholder:text-blanc/40 focus:border-mint"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										type: "email",
										value: form.email,
										onChange: (e) => setForm({
											...form,
											email: e.target.value
										}),
										placeholder: "E-mail",
										className: "w-full border-b border-blanc/30 bg-transparent py-3 text-sm outline-none placeholder:text-blanc/40 focus:border-mint"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: form.skill,
										onChange: (e) => setForm({
											...form,
											skill: e.target.value
										}),
										placeholder: "Compétence / rôle",
										className: "w-full border-b border-blanc/30 bg-transparent py-3 text-sm outline-none placeholder:text-blanc/40 focus:border-mint"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: form.project,
										onChange: (e) => setForm({
											...form,
											project: e.target.value
										}),
										className: "w-full border-b border-blanc/30 bg-noir py-3 text-sm text-blanc/70 outline-none",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Projet (facultatif)"
										}), site.projects.map((project) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: project.title,
											children: project.title
										}, project.id))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										required: true,
										minLength: 10,
										value: form.message,
										onChange: (e) => setForm({
											...form,
											message: e.target.value
										}),
										placeholder: "Votre message",
										rows: 3,
										className: "w-full resize-y border-b border-blanc/30 bg-transparent py-3 text-sm outline-none placeholder:text-blanc/40 focus:border-mint"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-start gap-3 pt-2 text-sm leading-relaxed text-blanc/70",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											required: true,
											checked: form.consent,
											onChange: (e) => setForm({
												...form,
												consent: e.target.checked
											}),
											className: "mt-1 accent-mint"
										}), "J’accepte que mon message soit transmis à Matthieu. Il reste privé."]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										disabled: busy,
										className: "flex h-12 w-full items-center justify-between border border-blanc/50 px-4 kicker transition hover:bg-mint hover:text-noir disabled:opacity-50",
										children: [
											busy ? "Envoi…" : "Envoyer ma contribution",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { size: 16 })
										]
									}),
									formStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										role: "status",
										className: "text-sm text-mint",
										children: formStatus
									})
								]
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {}),
			owner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setEditing((v) => !v),
				className: "fixed bottom-5 right-5 z-40 flex h-12 items-center gap-2 bg-mint px-4 kicker text-noir",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { size: 14 }), editing ? "Fermer l’édition" : "Éditer la page"]
			}),
			key && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 grid place-items-center bg-noir/70 p-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xl bg-blanc p-6 text-noir",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-4 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "kicker",
								children: ["Modifier · ", key.replaceAll("_", " ")]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Fermer",
								onClick: () => setKey(""),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 18 })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							autoFocus: true,
							value,
							onChange: (e) => setValue(e.target.value),
							rows: 8,
							className: "w-full border border-noir/15 bg-blanc p-3 text-sm outline-none focus:border-mint"
						}),
						notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-rose",
							children: notice
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex justify-end gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setKey(""),
								className: "h-11 px-4 text-sm",
								children: "Annuler"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy,
								onClick: () => void saveInline(),
								className: "h-11 bg-noir px-5 kicker text-blanc disabled:opacity-50",
								children: "Enregistrer"
							})]
						})
					]
				})
			})
		]
	});
}
function Home() {
	const site = Route$4.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landing, { site });
}
export { Home as component };
