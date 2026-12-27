import type { MouseEvent } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export function HeroBlock({
  content,
  editing = false,
  framed = false,
  onEdit,
}: {
  content: Record<string, string>;
  editing?: boolean;
  framed?: boolean;
  onEdit?: (key: string) => void;
}) {
  const text = (key: string) => content[key] ?? "";
  const activate = (key: string) => (event: MouseEvent) => {
    if (!onEdit) return;
    event.preventDefault();
    onEdit(key);
  };
  return (
    <section className={`relative flex flex-col justify-end overflow-hidden bg-noir text-blanc ${framed ? "min-h-[32rem] px-6 py-8" : "min-h-[92vh] px-5 pb-10 pt-28 md:min-h-screen md:px-10 md:pb-14"} ${editing ? "editing" : ""}`}>
      {text("hero_image") ? (
        <div className="absolute inset-0">
          <img
            src={text("hero_image")}
            alt=""
            className={`edit-target h-full w-full object-cover opacity-55 ${onEdit ? "cursor-pointer" : ""}`}
            onClick={activate("hero_image")}
          />
          <div className="absolute inset-0 bg-noir/55" />
        </div>
      ) : onEdit ? (
        <button type="button" className="absolute right-5 top-24 z-10 kicker text-blanc/70" onClick={activate("hero_image")}>
          Ajouter une image
        </button>
      ) : (
        <span className="absolute right-5 top-24 z-10 kicker text-blanc/45 md:right-10">AIME® / 01—∞</span>
      )}
      <div className="relative z-10 mx-auto w-full max-w-[100rem]">
        <div className="mb-10 flex items-center justify-between text-blanc/70">
          <span className="kicker">Une recherche ouverte, depuis 2024</span>
          <span className="kicker hidden md:block">Art · Design · Mémoire · Technologie</span>
        </div>
        <h1 className={`edit-target whitespace-pre-line ${framed ? "text-5xl font-extrabold leading-none tracking-tight" : "text-hero max-w-6xl"}`} onClick={activate("hero_title")}>
          {text("hero_title") || (onEdit ? "Titre du hero" : "AIME")}
        </h1>
        <div className="mt-12 grid gap-8 border-t border-blanc/30 pt-5 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="edit-target text-xl font-light md:text-2xl" onClick={activate("hero_subtitle")}>
              {text("hero_subtitle")}
            </p>
            <p className="edit-target mt-3 text-sm text-blanc/55" onClick={activate("hero_role")}>
              {text("hero_role")}
            </p>
          </div>
          <div className="md:col-span-4 md:col-start-7">
            <p className="edit-target max-w-sm text-base font-light leading-relaxed md:text-lg" onClick={activate("hero_question")}>
              {text("hero_question")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-3 md:col-start-10 md:justify-end">
            <a href="#explorations" className="inline-flex h-11 items-center gap-2 border border-blanc/60 px-4 kicker transition hover:bg-blanc hover:text-noir">
              Explorer <ArrowDown size={15} />
            </a>
            <a href="#participer" className="inline-flex h-11 items-center gap-2 bg-mint px-4 kicker text-noir transition hover:bg-blanc">
              Participer <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
