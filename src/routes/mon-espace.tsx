import { createFileRoute } from "@tanstack/react-router";
import { WeddingPrivateStudio } from "@/components/wedding/experience";

export const Route = createFileRoute("/mon-espace")({
  validateSearch: (search: Record<string, unknown>) => ({ wedding: typeof search.wedding === "string" ? search.wedding : undefined }),
  component: MonEspaceRoute,
});

function MonEspaceRoute() {
  return <WeddingPrivateStudio weddingId={Route.useSearch().wedding} />;
}
