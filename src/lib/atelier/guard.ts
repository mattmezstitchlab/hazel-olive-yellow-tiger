import { createMiddleware } from "@tanstack/react-start";
import { OWNER_EMAIL } from "./constants";

export class ForbiddenError extends Error {
  readonly status = 403;
  constructor() {
    super("Accès réservé au compte Google matthieu.lecointre@gmail.com.");
    this.name = "ForbiddenError";
  }
}

async function bearer() {
  const { getBearerToken } = await import("@/lib/auth/client");
  return getBearerToken() ?? undefined;
}

/** Resolves the session (or null). Does not throw when signed out. */
export const sessionMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => next({ sendContext: { bearerToken: await bearer() } }))
  .server(async ({ next, context }) => {
    const { getSessionUser } = await import("@/lib/auth/verify.server");
    const user = await getSessionUser(context.bearerToken);
    return next({ context: { sessionUser: user } });
  });

/**
 * Atelier mutations. Anonymous → 401. Any other account → 403.
 * Email is read from the auth user row, never from the client.
 */
export const ownerMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => next({ sendContext: { bearerToken: await bearer() } }))
  .server(async ({ next, context }) => {
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    const { UnauthorizedError, getSessionUser } = await import("@/lib/auth/verify.server");
    const { getSql } = await import("@/lib/db");
    assertSameSiteRequest();
    const sessionUser = await getSessionUser(context.bearerToken);
    if (!sessionUser) throw new UnauthorizedError();
    const sql = await getSql();
    const rows = await sql<{ email: string; verified: boolean }>`
      select email, "emailVerified" as verified from "user" where id = ${sessionUser.id} limit 1
    `;
    const email = (rows[0]?.email ?? "").trim().toLowerCase();
    const verified = rows[0]?.verified === true;
    if (!verified || email !== OWNER_EMAIL) throw new ForbiddenError();
    return next({ context: { userId: sessionUser.id, email } });
  });
