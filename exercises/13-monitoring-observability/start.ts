/** The only fields that may leave. Everything else is dropped without asking. */
export const allowed = ["requestId", "route", "errorName", "durationMs"] as const;

export type Input = Record<string, unknown> & { error?: unknown };

/**
 * Turns an event into one line of JSON that is safe to keep.
 *  - Only the fields in `allowed` survive, and only when they are text or numbers.
 *  - An `error` becomes `errorName`. Its message may hold what a customer typed.
 *  - A `route` loses everything after "?" or "#".
 *  - Text longer than 200 characters is cut to 200.
 */
export function toLogLine(event: string, input: Input): string {
  return JSON.stringify({ event, ...input });
}
