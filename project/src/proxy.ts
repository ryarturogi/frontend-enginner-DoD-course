import { type NextRequest, NextResponse } from "next/server";
import { isHttps } from "./server/config";
import { contentSecurityPolicy } from "./server/security-policy";

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64");
  const policy = contentSecurityPolicy({
    nonce,
    isDevelopment: process.env.NODE_ENV === "development",
    isHttps,
  });
  const requestId = crypto.randomUUID();

  // Next.js reads the nonce from the request's policy and adds it to every script it renders.
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);
  headers.set("x-request-id", requestId);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  response.headers.set("x-request-id", requestId);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|icon.svg).*)"],
};
