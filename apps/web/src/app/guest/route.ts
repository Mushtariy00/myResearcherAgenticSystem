import { headers } from "next/headers";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { guestAccount, usableAsGuest } from "@/lib/guest";
import { safeNextPath } from "@/lib/safe-redirect";
import { loginPathFor } from "@/lib/ui-version";

/**
 * GET /guest[?next=/path]: signs the visitor in to the guest account (lib/guest.ts) and sends
 * them on to `next`. With guest access off it sends them to the sign-in page; when the account
 * cannot serve (missing, an admin, suspended, a wrong password) the sign-in page says so.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const next = safeNextPath(request.nextUrl.searchParams.get("next"));
  const login = loginPathFor(next);
  const account = guestAccount();
  if (!account) {
    return seeOther(login);
  }
  const context = await auth.$context;
  const found = await context.internalAdapter.findUserByEmail(account.email);
  if (!usableAsGuest(found?.user)) {
    console.error("Guest access: the guest account is missing, an admin or suspended.");
    return seeOther(`${login}?guest=unavailable`);
  }
  try {
    // nextCookies() (lib/auth.ts) puts the new session's cookie on this response.
    await auth.api.signInEmail({
      body: { email: account.email, password: account.password },
      headers: await headers(),
    });
  } catch (error) {
    console.error("Guest access: sign-in failed:", error instanceof Error ? error.message : error);
    return seeOther(`${login}?guest=unavailable`);
  }
  return seeOther(next);
}

/** A relative redirect keeps the visitor on the address they came by (localhost or a link). */
function seeOther(location: string): Response {
  return new Response(null, {
    status: 303,
    headers: { Location: location, "Cache-Control": "no-store" },
  });
}
