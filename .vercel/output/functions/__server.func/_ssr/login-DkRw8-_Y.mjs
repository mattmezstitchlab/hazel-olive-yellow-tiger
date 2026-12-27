import { o as __toESM } from "../_runtime.mjs";
import { Kt as require_react, b as require_jsx_runtime, v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as SignInGate } from "./gates-DgGBhsJO.mjs";
import { a as OWNER_EMAIL, p as isOwnerEmail } from "./guard-C6-A7foo.mjs";
import { r as signIn } from "./client-LM-FwMph.mjs";
import { i as useCurrentUser, n as errorText } from "./media-DF7340hw.mjs";
// node_modules/.nitro/vite/services/ssr/assets/login-DkRw8-_Y.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function GoogleButton() {
	const [error, setError] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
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
		})]
	});
}
function Login() {
	const user = useCurrentUser();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen bg-noir px-6 py-10 text-blanc",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-lg flex-col justify-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "kicker text-blanc/50",
				children: "AIME® / retour au site"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SignInGate, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-16 kicker text-mint",
						children: "Atelier privé"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-5 text-display",
						children: "Continuer avec Google."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-5 text-base leading-relaxed text-blanc/65",
						children: [
							"Réservé à ",
							OWNER_EMAIL,
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleButton, {})
				] }),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-16 kicker text-mint",
						children: isOwnerEmail(user?.primaryEmail) ? "Compte reconnu" : "Compte non autorisé"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-5 text-display",
						children: user?.primaryEmail || "Session ouverte"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/atelier",
						className: "mt-10 flex h-12 items-center justify-center border border-blanc/40 kicker",
						children: "Aller à l’atelier"
					})
				]
			})]
		})
	});
}
export { Login as component };
