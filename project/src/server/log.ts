/**
 * The only fields a log line may carry. Personal data stays out because there is no field to put
 * it in: no name, email, address, card or session id. Adding a field here is a decision to review.
 */
const allowedFields = [
  "requestId",
  "checkoutId",
  "orderId",
  "attempt",
  "amountCents",
  "itemCount",
  "durationMs",
  "invalidFields",
  "route",
  "errorName",
  "digest",
  "metric",
  "value",
  "rating",
] as const;

type LogFields = Partial<Record<(typeof allowedFields)[number], string | number | string[]>>;
type Level = "info" | "warn" | "error";
export type Log = (level: Level, event: string, fields?: LogFields) => void;

export function createLog(write: (line: string) => void, now = () => new Date()): Log {
  return (level, event, fields = {}) => {
    // Types vanish at run time, so the list is applied again here.
    const safe = Object.fromEntries(allowedFields.map((name) => [name, fields[name]]));
    write(JSON.stringify({ time: now().toISOString(), level, event, ...safe }));
  };
}

// biome-ignore lint/suspicious/noConsole: this is the one place that writes to the console.
export const log = createLog((line) => console.log(line));
