import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/aime/landing";
import { getPublicSite } from "@/lib/atelier/server";

export const Route = createFileRoute("/")({
  loader: () => getPublicSite(),
  component: Home,
});

function Home() {
  const site = Route.useLoaderData();
  return <Landing site={site} />;
}
