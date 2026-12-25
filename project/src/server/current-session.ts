import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { type CheckoutSession, withCart } from "./checkout-session";
import { isHttps } from "./config";
import { sessions } from "./services";

// The __Host- prefix makes the browser insist on Secure, Path=/ and no Domain. It needs HTTPS,
// and Safari does not make an exception for http://localhost.
const COOKIE = isHttps ? "__Host-session" : "session";

/** For pages. Rendering cannot set cookies, so there may be no session yet. */
export const readSession = cache(async (): Promise<CheckoutSession | undefined> => {
  const id = (await cookies()).get(COOKIE)?.value;
  return id ? sessions.get(id) : undefined;
});

/** For Server Actions, which can set the cookie. */
export async function ensureSession(): Promise<CheckoutSession> {
  const existing = await readSession();
  if (existing) return existing;

  const session = await sessions.create();
  (await cookies()).set(COOKIE, session.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return session;
}

export async function saveCart(session: CheckoutSession, cart: CheckoutSession["cart"]) {
  await sessions.save(withCart(session, cart));
}

export async function requestId(): Promise<string> {
  return (await headers()).get("x-request-id") ?? "none";
}
