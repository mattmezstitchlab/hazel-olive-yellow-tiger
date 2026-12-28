import { createFileRoute } from "@tanstack/react-router";
import { RecherchePage } from "@/components/aime/simple-pages";
import { getPublicSite } from "@/lib/atelier/server";

export const Route = createFileRoute("/recherche")({
  loader: () => getPublicSite(),
  component: RechercheRoute,
});

function RechercheRoute() {
  const site = Route.useLoaderData();
  return <RecherchePage projects={site.projects} technologies={site.technologies} />;
}
