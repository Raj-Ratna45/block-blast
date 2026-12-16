import { beforeEach, describe, expect, it } from "vitest";

import { clearSession, logIn, readSession, saveSession, signUp } from "@/lib/block-blast-auth";

describe("Block Blast local accounts", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("signs up, stores the session and keeps the name", () => {
    const result = signUp({ name: " Asha ", email: "ASHA@example.com", password: "secret123" });

    expect(result.ok).toBe(true);
    expect(readSession()).toEqual({ name: "Asha", email: "asha@example.com" });
  });

  it("rejects a duplicate email", () => {
    signUp({ name: "Asha", email: "asha@example.com", password: "secret123" });

    const again = signUp({ name: "Asha", email: "asha@example.com", password: "another1" });

    expect(again).toEqual({
      ok: false,
      error: "An account with this email already exists.",
    });
  });

  it("rejects short passwords and bad emails", () => {
    expect(signUp({ name: "Asha", email: "asha@example.com", password: "123" }).ok).toBe(false);
    expect(signUp({ name: "Asha", email: "not-an-email", password: "secret123" }).ok).toBe(false);
  });

  it("logs in with the right password and rejects a wrong one", () => {
    signUp({ name: "Asha", email: "asha@example.com", password: "secret123" });
    clearSession();

    expect(logIn({ email: "asha@example.com", password: "nope" })).toEqual({
      ok: false,
      error: "Incorrect password. Try again.",
    });

    const result = logIn({ email: "ASHA@example.com", password: "secret123" });
    expect(result.ok).toBe(true);
    expect(readSession()?.name).toBe("Asha");
  });

  it("reports unknown emails and clears sessions", () => {
    expect(logIn({ email: "nobody@example.com", password: "secret123" })).toEqual({
      ok: false,
      error: "No account found for this email. Sign up first.",
    });

    saveSession({ name: "Guest", email: "guest@blockblast.local" });
    clearSession();

    expect(readSession()).toBeNull();
  });
});
