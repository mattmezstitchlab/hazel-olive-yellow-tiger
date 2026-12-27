import { o as __toESM } from "../_runtime.mjs";
import { Kt as require_react, b as require_jsx_runtime, v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as Menu, f as ArrowUpRight, t as X } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/chrome-Bc0li3k6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SiteHeader({ tone = "light" }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const bar = tone === "dark" ? "border-blanc/15 bg-noir/90 text-blanc" : "border-noir/10 bg-blanc/95 text-noir";
	const muted = tone === "dark" ? "text-blanc/60 hover:text-blanc" : "text-gris hover:text-noir";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: `fixed top-0 z-40 w-full border-b backdrop-blur-sm ${bar}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "shell flex h-16 items-center justify-between",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "text-lg font-bold tracking-tight",
					children: ["AIME", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "align-top text-xs",
						children: "®"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "hidden items-center gap-8 md:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "kicker hover:opacity-60",
							href: "/#manifeste",
							children: "Manifeste"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "kicker hover:opacity-60",
							href: "/#explorations",
							children: "Explorations"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "kicker hover:opacity-60",
							href: "/#journal",
							children: "Journal"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "kicker hover:opacity-60",
							href: "/#participer",
							children: "Participer"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/atelier",
					className: `hidden items-center gap-1 kicker md:inline-flex ${muted}`,
					children: ["Atelier ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { size: 14 })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "grid h-11 w-11 place-items-center md:hidden",
					"aria-label": open ? "Fermer le menu" : "Ouvrir le menu",
					onClick: () => setOpen((v) => !v),
					children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 20 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { size: 20 })
				})
			]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
			className: `grid gap-4 border-t px-5 py-6 md:hidden ${tone === "dark" ? "border-blanc/15 bg-noir" : "border-noir/10 bg-blanc"}`,
			children: [[
				["#manifeste", "Manifeste"],
				["#explorations", "Explorations"],
				["#journal", "Journal"],
				["#participer", "Participer"]
			].map(([href, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "kicker",
				href,
				onClick: () => setOpen(false),
				children: label
			}, href)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/atelier",
				className: "kicker",
				onClick: () => setOpen(false),
				children: "Atelier"
			})]
		})]
	});
}
function SiteFooter() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		className: "bg-noir text-blanc",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "shell",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-10 border-b border-blanc/20 py-12 md:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "md:col-span-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-3xl font-semibold tracking-tight",
						children: "AIME®"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-xs text-sm leading-relaxed text-blanc/60",
						children: "Architecture Intelligente de la Mémoire Ensemble."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "md:col-span-4 md:col-start-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm leading-relaxed text-blanc/80",
						children: [
							"Moins de complexité.",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Plus de temps pour vivre."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						className: "mt-4 inline-flex items-center gap-1 text-sm text-mint",
						href: "https://lemondeaime.com",
						target: "_blank",
						rel: "noreferrer",
						children: ["lemondeaime.com ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { size: 14 })]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col justify-between gap-3 py-5 text-blanc/50 md:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kicker",
					children: "Matthieu Lecointre — artiste, concepteur et directeur artistique"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "kicker",
					children: ["Recherche ouverte · ", (/* @__PURE__ */ new Date()).getFullYear()]
				})]
			})]
		})
	});
}
export { SiteHeader as n, SiteFooter as t };
