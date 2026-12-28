import { createFileRoute } from "@tanstack/react-router";
import { ApplicationsPage } from "@/components/aime/simple-pages";
import { getPublicSite } from "@/lib/atelier/server";

export const Route = createFileRoute("/applications")({
  loader: () => getPublicSite(),
  component: ApplicationsRoute,
});

function ApplicationsRoute() {
  const site = Route.useLoaderData();
  return <ApplicationsPage projects={site.projects} />;
}
