import type { NextConfig } from "next";

// The Content Security Policy needs a fresh nonce per request, so it lives in src/proxy.ts.
// These headers never change, and they also cover static files that skip the proxy.
const staticHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  typedRoutes: true,
  agentRules: false,
  headers: async () => [{ source: "/:path*", headers: staticHeaders }],
};

export default nextConfig;
