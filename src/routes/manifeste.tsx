import { createFileRoute } from "@tanstack/react-router";
import { ManifestePage } from "@/components/aime/simple-pages";
import { getPublicSite } from "@/lib/atelier/server";

export const Route = createFileRoute("/manifeste")({
  loader: () => getPublicSite(),
  component: ManifesteRoute,
});

function ManifesteRoute() {
  const site = Route.useLoaderData();
  return <ManifestePage content={site.content} />;
}
