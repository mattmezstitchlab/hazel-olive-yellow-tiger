import { createFileRoute } from "@tanstack/react-router";
import { MetiersDetailPage, resolveMetiers } from "@/components/aime/metiers-page";
import { getPublicSite } from "@/lib/atelier/server";

export const Route = createFileRoute("/metiers/$slug")({
  loader: async ({ params }) => {
    const site = await getPublicSite();
    return { slug: params.slug, metiers: resolveMetiers(site.content) };
  },
  component: MetiersDetailRoute,
});

function MetiersDetailRoute() {
  const { slug, metiers } = Route.useLoaderData();
  return <MetiersDetailPage slug={slug} metiers={metiers} />;
}
