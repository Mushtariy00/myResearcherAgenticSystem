import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const auth = vi.hoisted(() => ({ findUserByEmail: vi.fn(), signInEmail: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "user-agent": "test" }) }));
vi.mock("@/lib/auth", () => ({
  auth: {
    $context: Promise.resolve({ internalAdapter: { findUserByEmail: auth.findUserByEmail } }),
    api: { signInEmail: auth.signInEmail },
  },
}));

const visit = (query = "") => GET(new NextRequest(`http://localhost:8080/guest${query}`));

beforeEach(() => {
  vi.stubEnv("ARP_GUEST_EMAIL", " guest@lab.example ");
  vi.stubEnv("ARP_GUEST_PASSWORD", "correct horse");
  auth.findUserByEmail.mockResolvedValue({ user: { role: "user", banned: false }, accounts: [] });
  auth.signInEmail.mockResolvedValue({ token: "t" });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("GET /guest", () => {
  it("signs the visitor in to the guest account and sends them on", async () => {
    const response = await visit("?next=%2Fruns%2Fr1%3Fstage%3Dmethod");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/runs/r1?stage=method");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(auth.findUserByEmail).toHaveBeenCalledWith("guest@lab.example");
    expect(auth.signInEmail).toHaveBeenCalledWith(
      expect.objectContaining({ body: { email: "guest@lab.example", password: "correct horse" } }),
    );
  });

  it("lands on the dashboard of either version, and never on another site", async () => {
    expect((await visit()).headers.get("location")).toBe("/");
    expect((await visit("?next=%2Fstudio%2Fdashboard")).headers.get("location")).toBe(
      "/studio/dashboard",
    );
    expect((await visit("?next=https%3A%2F%2Fevil.example")).headers.get("location")).toBe("/");
    expect((await visit("?next=%2Fguest")).headers.get("location")).toBe("/");
  });

  it("sends visitors to the sign-in page while guest access is off", async () => {
    vi.stubEnv("ARP_GUEST_PASSWORD", "");
    expect((await visit()).headers.get("location")).toBe("/login");
    expect((await visit("?next=%2Fstudio%2Fpapers")).headers.get("location")).toBe("/studio/login");
    expect(auth.findUserByEmail).not.toHaveBeenCalled();
    expect(auth.signInEmail).not.toHaveBeenCalled();
  });

  it.each([
    ["missing", null],
    ["an admin", { user: { role: "admin", banned: false } }],
    ["an admin among other roles", { user: { role: "user, admin", banned: false } }],
    ["suspended", { user: { role: "user", banned: true } }],
  ])("refuses an account that is %s, without signing in", async (_case, found) => {
    auth.findUserByEmail.mockResolvedValueOnce(found);
    const response = await visit("?next=%2Fstudio%2Fdashboard");
    expect(response.headers.get("location")).toBe("/studio/login?guest=unavailable");
    expect(auth.signInEmail).not.toHaveBeenCalled();
  });

  it("says so on the sign-in page when the sign-in fails", async () => {
    auth.signInEmail.mockRejectedValueOnce(new Error("Invalid email or password"));
    const response = await visit("?next=%2Fprojects%2Fp1");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/login?guest=unavailable");
  });
});
