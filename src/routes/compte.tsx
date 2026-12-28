import { createFileRoute } from "@tanstack/react-router";
import { ComptePage } from "@/components/aime/simple-pages";

export const Route = createFileRoute("/compte")({
  component: CompteRoute,
});

function CompteRoute() {
  return <ComptePage />;
}
