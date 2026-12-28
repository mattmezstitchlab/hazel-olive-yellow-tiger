import { useEffect, useRef, useState } from "react";

/**
 * Démonstration animée des Dossiers intelligents (§4 — SECTION DOSSIERS INTELLIGENTS).
 *
 * Un dossier est renommé « Mariage — 26 juin 2027 », puis les dossiers associés
 * apparaissent progressivement : Invités, Prestataires, Budget, Planning,
 * Musique, Mini-site. Animation interruptible, respectueuse de la réduction
 * des animations (CSS transitions, pas de keyframes figées).
 */
const ASSOCIATED = [
  { key: "invites", label: "Invités" },
  { key: "prestataires", label: "Prestataires" },
  { key: "budget", label: "Budget" },
  { key: "planning", label: "Planning" },
  { key: "musique", label: "Musique" },
  { key: "minisite", label: "Mini-site" },
];

export function DossiersDemo() {
  const [phase, setPhase] = useState<"idle" | "renaming" | "reveal">("idle");
  const [label, setLabel] = useState("");
  const [shown, setShown] = useState<string[]>([]);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const run = () => {
    clearTimers();
    setPhase("renaming");
    setLabel("");
    setShown([]);
    const target = "Mariage — 26 juin 2027";
    let i = 0;
    const type = window.setInterval(() => {
      i += 1;
      setLabel(target.slice(0, i));
      if (i >= target.length) {
        window.clearInterval(type);
        timers.current.push(
          window.setTimeout(() => {
            setPhase("reveal");
            ASSOCIATED.forEach((item, index) => {
              timers.current.push(
                window.setTimeout(() => {
                  setShown((current) => [...current, item.key]);
                }, index * 180),
              );
            });
          }, 350),
        );
      }
    }, 55);
    timers.current.push(type as unknown as number);
  };

  const reset = () => {
    clearTimers();
    setPhase("idle");
    setLabel("");
    setShown([]);
  };

  return (
    <div className="w-full max-w-3xl">
      <div className="rounded-2xl border border-noir/12 bg-blanc/70 p-6 md:p-8">
        <div className="flex items-center justify-between">
          <span className="kicker text-gris">{phase === "idle" ? "Un dossier, à renommer" : "Dossier — intelligence"}</span>
          {phase !== "idle" && (
            <button type="button" onClick={reset} className="kicker text-gris underline-offset-4 hover:underline">
              Réinitialiser
            </button>
          )}
        </div>

        <div className="mt-6">
          {phase === "idle" && (
            <button type="button" onClick={run} className="press flex h-12 items-center gap-2 bg-noir px-5 kicker text-ivoire">
              Lancer la démonstration
            </button>
          )}
          <div
            className={`flex h-16 items-center rounded-xl bg-nacre px-5 ${phase === "idle" ? "hidden" : ""}`}
            aria-live="polite"
          >
            <span className="flex items-center gap-2.5 text-lg font-medium tracking-tight">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-mint text-xs">📁</span>
              <span className="truncate">{label || "…"}</span>
              {phase === "renaming" && <span className="kicker text-gris">écrit…</span>}
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ASSOCIATED.map((item) => {
            const active = shown.includes(item.key);
            return (
              <div
                key={item.key}
                className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm transition-all duration-500 ${
                  active
                    ? "border-noir/15 bg-ivoire text-noir"
                    : "border-transparent bg-transparent text-gris/40"
                }`}
              >
                <span className={`grid h-6 w-6 place-items-center rounded-md text-xs ${active ? "bg-mint/20 text-architecture" : "bg-noir/5"}`}>
                  ◖
                </span>
                {item.label}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
