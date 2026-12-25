"use client";

import { type ReactNode, useEffect, useRef } from "react";

let isFirstPage = true;

/**
 * Moving between steps swaps the page without a reload, and the button that was pressed is gone.
 * Focus goes to the new heading so that keyboard and screen reader users start from there.
 * The first page of a visit is left alone: the browser already starts at the top.
 */
export function PageHeading({ children }: { children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!isFirstPage) heading.current?.focus();
    isFirstPage = false;
  }, []);

  return (
    <h1 ref={heading} tabIndex={-1}>
      {children}
    </h1>
  );
}
