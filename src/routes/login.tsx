import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SignInGate } from "@/lib/auth/gates";
import { OWNER_EMAIL, isOwnerEmail } from "@/lib/atelier/constants";
import { signIn } from "@/lib/auth/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { errorText } from "@/components/aime/media";

export const Route = createFileRoute("/login")({
  component: Login,
});

function GoogleButton() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <div className="mt-10">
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

function Login() {
  const user = useCurrentUser();
  return (
    <main className="grid min-h-screen bg-noir px-6 py-10 text-blanc">
      <div className="mx-auto flex w-full max-w-lg flex-col justify-center">
        <Link to="/" className="kicker text-blanc/50">
          AIME® / retour au site
        </Link>
        <SignInGate
          fallback={
            <>
              <p className="mt-16 kicker text-mint">Atelier privé</p>
              <h1 className="mt-5 text-display">Continuer avec Google.</h1>
              <p className="mt-5 text-base leading-relaxed text-blanc/65">Réservé à {OWNER_EMAIL}.</p>
              <GoogleButton />
            </>
          }
        >
          <p className="mt-16 kicker text-mint">{isOwnerEmail(user?.primaryEmail) ? "Compte reconnu" : "Compte non autorisé"}</p>
          <h1 className="mt-5 text-display">{user?.primaryEmail || "Session ouverte"}</h1>
          <Link to="/atelier" className="mt-10 flex h-12 items-center justify-center border border-blanc/40 kicker">
            Aller à l’atelier
          </Link>
        </SignInGate>
      </div>
    </main>
  );
}
