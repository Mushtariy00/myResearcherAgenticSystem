/**
 * Guest access for visitors who get a share link, such as a professor trying the platform: the
 * sign-in pages offer "Continue as guest", and GET /guest (app/guest/route.ts) signs the visitor
 * in to one ordinary account without asking for a password. The password stays on the server.
 *
 * It is off unless the web server starts with ARP_GUEST_EMAIL and ARP_GUEST_PASSWORD in its
 * environment. They are deliberately not read from `.env` (lib/load-env.ts copies only the web
 * app's own keys), so guest access exists only while something like the share script turns it on.
 */

export type GuestAccount = { email: string; password: string };

/** The guest account from the environment, or null when guest access is off. */
export function guestAccount(
  env: Record<string, string | undefined> = process.env,
): GuestAccount | null {
  const email = env.ARP_GUEST_EMAIL?.trim();
  const password = env.ARP_GUEST_PASSWORD;
  return email && password ? { email, password } : null;
}

export function guestEnabled(): boolean {
  return guestAccount() !== null;
}

/**
 * Whether an account may serve as the guest: it must exist, be active, and hold no admin role
 * (Better Auth keeps several roles comma-separated), so a mistake in the settings cannot hand
 * admin rights to anyone with the link. Takes the stored user as Better Auth returns it, whose
 * type does not show the admin plugin's `role` and `banned` columns.
 */
export function usableAsGuest(user: object | null | undefined): boolean {
  if (!user) {
    return false;
  }
  const { role, banned } = user as { role?: unknown; banned?: unknown };
  if (banned) {
    return false;
  }
  const roles = typeof role === "string" ? role.split(",") : [];
  return !roles.some((name) => name.trim() === "admin");
}
