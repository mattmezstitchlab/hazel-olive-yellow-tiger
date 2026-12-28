import { createFileRoute } from "@tanstack/react-router";
import { AimeOsPage } from "@/components/aime/aime-os-page";

export const Route = createFileRoute("/aime-os")({
  component: AimeOsRoute,
});

function AimeOsRoute() {
  return <AimeOsPage />;
}
