import { createFileRoute } from "@tanstack/react-router";
import { AssistancePage } from "@/components/aime/simple-pages";

export const Route = createFileRoute("/assistance")({
  component: AssistanceRoute,
});

function AssistanceRoute() {
  return <AssistancePage />;
}
