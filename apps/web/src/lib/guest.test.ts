import { describe, expect, it } from "vitest";
import { guestAccount, usableAsGuest } from "./guest";

describe("guest access", () => {
  it("is on only with both an email and a password", () => {
    expect(guestAccount({})).toBeNull();
    expect(guestAccount({ ARP_GUEST_EMAIL: "guest@lab.example" })).toBeNull();
    expect(guestAccount({ ARP_GUEST_PASSWORD: "correct horse" })).toBeNull();
    expect(guestAccount({ ARP_GUEST_EMAIL: "  ", ARP_GUEST_PASSWORD: "correct horse" })).toBeNull();
    // The email is trimmed; the password is used exactly as given.
    expect(
      guestAccount({
        ARP_GUEST_EMAIL: " guest@lab.example ",
        ARP_GUEST_PASSWORD: " correct horse",
      }),
    ).toEqual({ email: "guest@lab.example", password: " correct horse" });
  });

  it("never serves an admin or a suspended account", () => {
    expect(usableAsGuest({ role: "user", banned: false })).toBe(true);
    expect(usableAsGuest({ role: null, banned: null })).toBe(true);
    expect(usableAsGuest({ role: "admin" })).toBe(false);
    expect(usableAsGuest({ role: "user, admin" })).toBe(false);
    expect(usableAsGuest({ role: "user", banned: true })).toBe(false);
    expect(usableAsGuest(null)).toBe(false);
    expect(usableAsGuest(undefined)).toBe(false);
  });
});
