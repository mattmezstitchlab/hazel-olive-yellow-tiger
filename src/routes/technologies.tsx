import { createFileRoute } from "@tanstack/react-router";
import { TechnologiesPage } from "@/components/aime/technologies-page";
import { getPublicSite } from "@/lib/atelier/server";

export const Route = createFileRoute("/technologies")({
  loader: () => getPublicSite(),
  component: TechnologiesRoute,
});

function TechnologiesRoute() {
  const site = Route.useLoaderData();
  return <TechnologiesPage technologies={site.technologies} />;
}
