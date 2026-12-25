"use client";

import { useEffect, useRef } from "react";

export function ErrorNotice({ error, retry }: { error: unknown; retry: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const digest =
    typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : null;

  return (
    <div className="notice">
      <h1 ref={heading} tabIndex={-1}>
        Something went wrong on our side
      </h1>
      <p>Your cart is safe. If you were paying, trying again will not charge you twice.</p>
      <button type="button" className="button" onClick={retry}>
        Try again
      </button>
      {digest && <p className="reference">If you contact us, mention code {digest}.</p>}
    </div>
  );
}
