"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  children: ReactNode;
  pendingLabel: string;
  kind?: "main" | "quiet";
  /** For forms that run their action by hand, which useFormStatus cannot see. */
  isPending?: boolean;
};

/**
 * Uses aria-disabled and not disabled: a disabled button loses the focus, and a keyboard user would
 * be sent to the top of the page. A repeated press is harmless, because the server expects it.
 */
export function SubmitButton({ children, pendingLabel, kind = "main", isPending = false }: Props) {
  const isBusy = useFormStatus().pending || isPending;

  return (
    <>
      <button
        type="submit"
        className={kind === "main" ? "button" : "button button-quiet"}
        aria-disabled={isBusy}
        onClick={(event) => isBusy && event.preventDefault()}
      >
        {/* One child, so that the flex layout keeps the spaces inside the label. */}
        <span>{isBusy ? pendingLabel : children}</span>
      </button>
      <span role="status" className="visually-hidden">
        {isBusy && pendingLabel}
      </span>
    </>
  );
}
