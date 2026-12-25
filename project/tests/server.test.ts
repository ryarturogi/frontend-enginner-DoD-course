import { afterEach, describe, expect, it, vi } from "vitest";
import { createMemorySessionStore } from "@/server/checkout-session";
import { contentSecurityPolicy } from "@/server/security-policy";

describe("session store", () => {
  it("forgets a session after a day", async () => {
    let time = 0;
    const store = createMemorySessionStore(() => time);
    const session = await store.create();

    time = 24 * 60 * 60 * 1000;
    expect(await store.get(session.id)).toBeUndefined();
    await store.create(); // sweeps what expired
  });

  it("does not let a caller change stored data by accident", async () => {
    const store = createMemorySessionStore();
    const session = await store.create();
    session.cart.push({ productId: "desk-pad", quantity: 1 });

    expect((await store.get(session.id))?.cart).toEqual([]);
  });
});

describe("content security policy", () => {
  const nonce = "abc";

  it("has no unsafe source in production", () => {
    const policy = contentSecurityPolicy({ nonce, isDevelopment: false, isHttps: true });
    expect(policy).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(policy).toContain("upgrade-insecure-requests");
    expect(policy).not.toContain("unsafe");
  });

  it("allows eval only while developing", () => {
    const policy = contentSecurityPolicy({ nonce, isDevelopment: true, isHttps: false });
    expect(policy).toContain("'unsafe-eval'");
    expect(policy).not.toContain("upgrade-insecure-requests");
  });
});

describe("config", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("stops the server when a value is wrong", async () => {
    vi.stubEnv("PAYMENT_TIMEOUT_MS", "soon");
    await expect(import("@/server/config")).rejects.toThrow("PAYMENT_TIMEOUT_MS");
  });
});
