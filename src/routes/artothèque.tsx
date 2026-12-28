import { createFileRoute } from "@tanstack/react-router";
import { ArtothèquePage } from "@/components/aime/artothèque-page";
import { getPublicSite } from "@/lib/atelier/server";

export const Route = createFileRoute("/artothèque")({
  loader: () => getPublicSite(),
  component: ArtothèqueRoute,
});

function ArtothèqueRoute() {
  const site = Route.useLoaderData();
  return <ArtothèquePage projects={site.projects} />;
}
