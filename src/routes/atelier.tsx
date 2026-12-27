import { useState, useSyncExternalStore, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AtelierStudio } from "@/components/aime/atelier-studio";
import { errorText } from "@/components/aime/media";
import { OWNER_EMAIL, isOwnerEmail } from "@/lib/atelier/constants";
import { signIn } from "@/lib/auth/client";
import { SignInGate } from "@/lib/auth/gates";
import { hasGateSessionMarker } from "@/lib/auth/gate-session-marker";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/atelier")({
  component: AtelierRoute,
});

const subscribe = () => () => {};

function GoogleButton() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setPending(true);
          setError("");
          void signIn("grok-google", { callbackURL: "/atelier" }).catch((err: unknown) => {
            setError(errorText(err));
            setPending(false);
          });
        }}
        className="flex h-12 w-full items-center justify-center bg-blanc kicker text-noir disabled:opacity-60"
      >
        {pending ? "Ouverture de Google…" : "Continuer avec Google"}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-rose">
          {error}
        </p>
      )}
    </div>
  );
}

function GateFrame({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen bg-noir px-6 py-10 text-blanc">
      <div className="mx-auto flex w-full max-w-lg flex-col justify-center">
        <Link to="/" className="kicker text-blanc/50">
          AIME® / retour au site
        </Link>
        {children}
      </div>
    </main>
  );
}

function Locked() {
  return (
    <GateFrame>
      <p className="mt-16 kicker text-mint">Atelier privé</p>
      <h1 className="mt-5 text-display">Seul un compte peut entrer.</h1>
      <p className="mt-5 max-w-md text-base leading-relaxed text-blanc/65">
        L’atelier n’est plus public. Il s’ouvre uniquement avec le compte Google {OWNER_EMAIL}. Les recherches restent lisibles par tout le monde.
      </p>
      <div className="mt-10">
        <GoogleButton />
      </div>
    </GateFrame>
  );
}

function Denied({ email }: { email: string | null }) {
  const gate = useSyncExternalStore(subscribe, hasGateSessionMarker, () => false);
  return (
    <GateFrame>
      <p className="mt-16 kicker text-mint">Accès refusé</p>
      <h1 className="mt-5 text-display">Ce compte n’est pas l’atelier.</h1>
      <p className="mt-5 max-w-md text-base leading-relaxed text-blanc/65">
        Connecté en tant que {email || "un autre compte"}. Seul {OWNER_EMAIL} peut modifier le hero, les projets et le journal.
        {gate ? "" : " Déconnectez-vous, puis revenez avec ce compte Google."}
      </p>
    </GateFrame>
  );
}

function AtelierRoute() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) {
    return (
      <main className="grid min-h-screen place-items-center bg-noir text-blanc">
        <p className="kicker text-blanc/55">Vérification du compte…</p>
      </main>
    );
  }
  return (
    <SignInGate fallback={<Locked />}>
      {isOwnerEmail(user?.primaryEmail) ? <AtelierStudio /> : <Denied email={user?.primaryEmail ?? null} />}
    </SignInGate>
  );
}
