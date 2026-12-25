type Options = { nonce: string; isDevelopment: boolean; isHttps: boolean };

export function contentSecurityPolicy({ nonce, isDevelopment, isHttps }: Options): string {
  return [
    "default-src 'self'",
    // 'strict-dynamic' lets the scripts we sign load their own chunks. React needs eval, and the
    // dev server needs inline styles, only while developing.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDevelopment ? " 'unsafe-eval'" : ""}`,
    isDevelopment ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' data:",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isHttps ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}
