import { createFileRoute } from "@tanstack/react-router";
import { PageRenderer } from "@/components/aime/simple-pages";
import { getPageBySlug } from "@/lib/atelier/server";

export const Route = createFileRoute("/page/$slug")({
  loader: ({ params }) => getPageBySlug({ data: params.slug }),
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.title} — AIME®` : "Page — AIME®" },
      { name: "description", content: loaderData?.subtitle || "AIME" },
    ],
  }),
  component: PageRoute,
});

function PageRoute() {
  const page = Route.useLoaderData();
  if (!page) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivoire px-6 text-center">
        <div>
          <p className="text-display">Page introuvable.</p>
          <a href="/" className="mt-6 inline-block border-b border-noir pb-1">Retour à AIME</a>
        </div>
      </div>
    );
  }
  return <PageRenderer page={page} />;
}
