import type { z } from "zod";

export type FormState<Field extends string> = {
  errors: Partial<Record<Field, string>>;
  /** A problem with the whole form, such as a declined card. */
  message?: string;
  /** What the person typed, sent back so that a failed submit does not empty the form. */
  values?: Partial<Record<Field, string>>;
};

/** Keeps the first message for each field: one clear instruction beats a list. */
export function fieldErrors<Field extends string>(error: z.ZodError): FormState<Field>["errors"] {
  const errors: Partial<Record<string, string>> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= issue.message;
  }
  return errors as FormState<Field>["errors"];
}
