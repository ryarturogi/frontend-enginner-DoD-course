export type EmailFieldProps = { error?: string };

/** It looks right on the screen. Find out what a screen reader makes of it. */
export function EmailField({ error }: EmailFieldProps) {
  return (
    <div>
      <span>Email</span>
      <p>We only use it for the receipt</p>
      <input name="email" style={{ borderColor: error ? "red" : "gray" }} />
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

/**
 * After signing in, people go back to the page in `?next=`. Anyone can write that link, so return
 * the path only when it stays on this site, and "/" when it does not.
 */
export function safeReturnPath(next: string | null): string {
  return next?.startsWith("/") ? next : "/";
}
