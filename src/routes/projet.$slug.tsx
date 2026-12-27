import { createFileRoute } from "@tanstack/react-router";
import { ProjectPage } from "@/components/aime/project-page";
import { getProjectBySlug } from "@/lib/atelier/server";

export const Route = createFileRoute("/projet/$slug")({
  loader: ({ params }) => getProjectBySlug({ data: params.slug }),
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData ? `${loaderData.title} — AIME®` : "Projet — AIME®",
      },
      {
        name: "description",
        content: loaderData?.description || "Recherche ouverte AIME",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const project = Route.useLoaderData();
  return <ProjectPage project={project} />;
}
