import { createFileRoute } from "@tanstack/react-router";
import { WeddingDemo } from "@/components/wedding/experience";
import type { WeddingRole } from "@/lib/wedding/types";

type DemoSearch = { role?: WeddingRole; modele?: string; vue?: "recto" | "verso" | "builder" };
const roles: WeddingRole[] = ["couple", "organizer", "witness", "vendor", "guest"];

export const Route = createFileRoute("/demo")({
  validateSearch: (search: Record<string, unknown>): DemoSearch => ({
    role: typeof search.role === "string" && roles.includes(search.role as WeddingRole) ? search.role as WeddingRole : undefined,
    modele: typeof search.modele === "string" ? search.modele : undefined,
    vue: search.vue === "verso" || search.vue === "builder" || search.vue === "recto" ? search.vue : undefined,
  }),
  component: DemoRoute,
});

function DemoRoute() {
  const search = Route.useSearch();
  return <WeddingDemo initialRole={search.role} initialTemplate={search.modele} initialView={search.vue} />;
}
