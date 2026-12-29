import { createFileRoute } from "@tanstack/react-router";
import { WeddingInvitationPage } from "@/components/wedding/invitation";
import { getWeddingInvitation } from "@/lib/wedding/server";

export const Route = createFileRoute("/invitation/$token")({
  loader: ({ params }) => getWeddingInvitation({ data: params.token }),
  component: InvitationRoute,
});

function InvitationRoute() {
  const { token } = Route.useParams();
  return <WeddingInvitationPage token={token} invitation={Route.useLoaderData()} />;
}
