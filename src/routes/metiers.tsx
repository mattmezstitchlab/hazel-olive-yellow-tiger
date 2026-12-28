import { createFileRoute } from "@tanstack/react-router";
import { MetiersIndexPage, resolveMetiers } from "@/components/aime/metiers-page";
import { getPublicSite } from "@/lib/atelier/server";

export const Route = createFileRoute("/metiers")({
  loader: () => getPublicSite(),
  component: MetiersRoute,
});

function MetiersRoute() {
  const site = Route.useLoaderData();
  return <MetiersIndexPage metiers={resolveMetiers(site.content)} />;
}
