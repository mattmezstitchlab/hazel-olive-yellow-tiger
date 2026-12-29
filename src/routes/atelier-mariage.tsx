import { createFileRoute } from "@tanstack/react-router";
import { SignInButtons, SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { isOwnerEmail } from "@/lib/atelier/constants";
import { WeddingMasterAtelier } from "@/components/wedding/master";

export const Route = createFileRoute("/atelier-mariage")({ component: AtelierMariageRoute });

function AtelierMariageRoute() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return <div className="wedding-page"><main className="wedding-info-hero"><p>Vérification du compte propriétaire…</p></main></div>;
  return <SignInGate fallback={<div className="wedding-page"><main className="wedding-info-hero"><span className="wedding-eyebrow">Atelier maître</span><h1>Un compte<br /><em>propriétaire.</em></h1><p>Cette administration est réservée au compte vérifié du propriétaire AIME.</p><SignInButtons /></main></div>}>{isOwnerEmail(user?.primaryEmail) ? <WeddingMasterAtelier /> : <div className="wedding-page"><main className="wedding-info-hero"><span className="wedding-eyebrow">Accès refusé</span><h1>Ce compte n’est<br /><em>pas le propriétaire.</em></h1><p>Aucune modification de modèle n’est autorisée pour ce compte.</p></main></div>}</SignInGate>;
}
