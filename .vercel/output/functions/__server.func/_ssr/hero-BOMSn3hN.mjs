import { f as ArrowUpRight, p as ArrowDown } from "../_libs/lucide-react.mjs";
import { b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/hero-BOMSn3hN.js
var import_jsx_runtime = require_jsx_runtime();
function HeroBlock({ content, editing = false, framed = false, onEdit }) {
	const text = (key) => content[key] ?? "";
	const activate = (key) => (event) => {
		if (!onEdit) return;
		event.preventDefault();
		onEdit(key);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `relative flex flex-col justify-end overflow-hidden bg-noir text-blanc ${framed ? "min-h-[32rem] px-6 py-8" : "min-h-[92vh] px-5 pb-10 pt-28 md:min-h-screen md:px-10 md:pb-14"} ${editing ? "editing" : ""}`,
		children: [text("hero_image") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute inset-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: text("hero_image"),
				alt: "",
				className: `edit-target h-full w-full object-cover opacity-55 ${onEdit ? "cursor-pointer" : ""}`,
				onClick: activate("hero_image")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-noir/55" })]
		}) : onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "absolute right-5 top-24 z-10 kicker text-blanc/70",
			onClick: activate("hero_image"),
			children: "Ajouter une image"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute right-5 top-24 z-10 kicker text-blanc/45 md:right-10",
			children: "AIME® / 01—∞"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[100rem]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-10 flex items-center justify-between text-blanc/70",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "kicker",
						children: "Une recherche ouverte, depuis 2024"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "kicker hidden md:block",
						children: "Art · Design · Mémoire · Technologie"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: `edit-target whitespace-pre-line ${framed ? "text-5xl font-extrabold leading-none tracking-tight" : "text-hero max-w-6xl"}`,
					onClick: activate("hero_title"),
					children: text("hero_title") || (onEdit ? "Titre du hero" : "AIME")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-12 grid gap-8 border-t border-blanc/30 pt-5 md:grid-cols-12",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "md:col-span-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "edit-target text-xl font-light md:text-2xl",
								onClick: activate("hero_subtitle"),
								children: text("hero_subtitle")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "edit-target mt-3 text-sm text-blanc/55",
								onClick: activate("hero_role"),
								children: text("hero_role")
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "md:col-span-4 md:col-start-7",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "edit-target max-w-sm text-base font-light leading-relaxed md:text-lg",
								onClick: activate("hero_question"),
								children: text("hero_question")
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-3 md:col-span-3 md:col-start-10 md:justify-end",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "#explorations",
								className: "inline-flex h-11 items-center gap-2 border border-blanc/60 px-4 kicker transition hover:bg-blanc hover:text-noir",
								children: ["Explorer ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { size: 15 })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "#participer",
								className: "inline-flex h-11 items-center gap-2 bg-mint px-4 kicker text-noir transition hover:bg-blanc",
								children: ["Participer ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { size: 15 })]
							})]
						})
					]
				})
			]
		})]
	});
}
export { HeroBlock as t };
