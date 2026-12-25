import { useId } from "react";
import type { EmailFieldProps } from "../07-security-accessibility/start";

export function EmailField({ error }: EmailFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id}>Email</label>
      <p id={hintId}>We only use it for the receipt</p>
      <input
        id={id}
        name="email"
        type="email"
        autoComplete="email"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${hintId} ${errorId}` : hintId}
        style={{ borderColor: error ? "red" : "gray" }}
      />
      {error && (
        <p id={errorId} style={{ color: "red" }}>
          {error}
        </p>
      )}
    </div>
  );
}

const HERE = "https://this-site.invalid";

export function safeReturnPath(next: string | null): string {
  if (!next?.startsWith("/")) return "/";
  // Browsers read "\" as "/" and skip tabs. Asking the same parser is safer than listing tricks.
  const url = new URL(next, HERE);
  return url.origin === HERE ? url.pathname + url.search + url.hash : "/";
}
