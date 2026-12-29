import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/aime/landing";
import { getPublicSite } from "@/lib/atelier/server";

export const Route = createFileRoute("/aime")({
  loader: () => getPublicSite(),
  component: AimeRoute,
});

function AimeRoute() {
  return <Landing site={Route.useLoaderData()} />;
}
