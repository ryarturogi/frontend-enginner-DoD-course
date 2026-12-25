"use client";

import { useEffect, useRef } from "react";
import type { FormState } from "@/domain/form";
import styles from "./error-summary.module.css";

/**
 * Takes the focus after a failed submit, so that a screen reader reads the problem and a keyboard
 * user lands next to the links that lead to each field. It is not role="alert": an alert speaks
 * without moving the focus, and using both would say everything twice.
 */
export function ErrorSummary<Field extends string>({ state }: { state: FormState<Field> }) {
  const box = useRef<HTMLElement>(null);
  const errors = Object.entries(state.errors) as [Field, string][];
  const hasProblem = errors.length > 0 || state.message !== undefined;

  // Every submit returns a new state object, so a second failure takes the focus again.
  useEffect(() => {
    if (hasProblem && state) box.current?.focus();
  }, [state, hasProblem]);

  if (!hasProblem) return null;

  return (
    <section ref={box} aria-labelledby="problem" tabIndex={-1} className={styles.box}>
      <p id="problem">{state.message ?? "Check these fields and send the form again."}</p>
      {errors.length > 0 && (
        <ul>
          {errors.map(([field, message]) => (
            <li key={field}>
              <a href={`#${field}`}>{message}</a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
