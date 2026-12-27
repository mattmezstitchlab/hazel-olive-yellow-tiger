import { b as require_jsx_runtime, v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as ArrowUpRight, i as Share2, l as ExternalLink } from "../_libs/lucide-react.mjs";
import { c as STATUS_CLASS } from "./guard-C6-A7foo.mjs";
import { n as SiteHeader, t as SiteFooter } from "./chrome-Bc0li3k6.mjs";
import { n as Route$1 } from "./router-BNLFzAUd.mjs";
// node_modules/.nitro/vite/services/ssr/assets/projet._slug-D3PNRLSy.js
var import_jsx_runtime = require_jsx_runtime();
var BLOCKS = [
	["context", "Contexte & problématique"],
	["process", "Hypothèse & processus créatif"],
	["mechanism", "Mécanisme imaginé"],
	["limits", "Résultats observés & limites"],
	["next", "Prochaines étapes"],
	["skills", "Compétences recherchées"]
];
function ProjectPage({ project }) {
	if (!project) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-screen place-items-center bg-blanc px-6 text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-display",
			children: "Projet introuvable."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/",
			className: "mt-6 inline-block border-b border-noir pb-1",
			children: "Retour à AIME"
		})] })
	});
	const content = project.content ?? {};
	const share = async () => {
		const url = `${window.location.origin}/projet/${project.slug}`;
		try {
			if (navigator.share) await navigator.share({
				title: project.title,
				url
			});
			else if (navigator.clipboard) {
				await navigator.clipboard.writeText(url);
				window.alert("Lien copié.");
			} else window.prompt("Copier le lien", url);
		} catch (error) {
			if (error?.name !== "AbortError") window.prompt("Copier le lien", url);
		}
	};
	const ratio = project.size === "portrait" ? "ratio-portrait" : project.size === "full" ? "ratio-full" : "ratio-wide";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "bg-blanc pb-24 pt-24",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "shell",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							className: "inline-flex items-center gap-2 text-sm",
							children: "← Recherches"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void share(),
							"aria-label": "Partager le projet",
							className: "grid h-11 w-11 place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { size: 18 })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-12 flex flex-wrap items-center gap-3 text-gris",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "kicker",
								children: project.category
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-2 w-2 rounded-full ${STATUS_CLASS[project.status] ?? "bg-gris"}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "kicker",
								children: project.status
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "kicker",
								children: project.year
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-6 max-w-5xl text-xxl",
						children: project.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 max-w-2xl text-xl leading-relaxed text-gris",
						children: project.description
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `mt-14 overflow-hidden bg-voile ${ratio}`,
						children: project.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: project.image_url,
							alt: project.title,
							className: "h-full w-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-full min-h-64 place-items-center px-8 text-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-4xl font-light tracking-tight text-noir/20 md:text-6xl",
								children: project.title
							})
						})
					}),
					Array.isArray(content.gallery) && content.gallery.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-2 gap-3 md:grid-cols-3",
						children: content.gallery.map((url, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url,
							alt: `${project.title} — archive ${index + 1}`,
							className: "ratio-wide w-full object-cover"
						}, `${url}-${index}`))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto mt-16 grid max-w-5xl gap-12 md:grid-cols-2",
						children: BLOCKS.map(([key, title]) => {
							const value = content[key];
							if (typeof value !== "string" || !value.trim()) return null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "kicker text-gris",
								children: title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 whitespace-pre-line text-lg leading-relaxed",
								children: value
							})] }, key);
						})
					}),
					content.link && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: content.link,
						target: "_blank",
						rel: "noreferrer",
						className: "mt-14 inline-flex items-center gap-2 border-b border-noir pb-1 text-sm",
						children: ["Explorer le prototype ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { size: 15 })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-20 border-t border-noir/15 pt-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kicker text-gris",
							children: "Contribuer à cette recherche"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "/#participer",
							className: "mt-4 inline-flex items-center gap-2 text-2xl hover:opacity-60",
							children: ["Participer ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {})]
						})]
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
	] });
}
function Page() {
	const project = Route$1.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPage, { project });
}
export { Page as component };
