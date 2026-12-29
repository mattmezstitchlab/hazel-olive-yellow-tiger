import { createFileRoute } from "@tanstack/react-router";
import { WeddingPublicSite } from "@/components/wedding/public";
import { WeddingLogo } from "@/components/wedding/brand";
import { getPublishedWedding } from "@/lib/wedding/server";

export const Route = createFileRoute("/mariage/$slug")({
  loader: ({ params }) => getPublishedWedding({ data: params.slug }),
  component: PublishedWeddingRoute,
});

function PublishedWeddingRoute() {
  const view = Route.useLoaderData();
  if (!view) return <div className="wedding-page"><header className="wedding-header"><div className="wedding-header-inner"><WeddingLogo /></div></header><main className="wedding-info-hero"><span className="wedding-eyebrow">Mariage</span><h1>Ce site n’est<br /><em>pas publié.</em></h1><p>Le lien est incorrect, le site est encore un brouillon ou sa publication a été retirée.</p><a href="/" className="wedding-button">Retour à AIME Wedding</a></main></div>;
  return <WeddingPublicSite view={view} />;
}
