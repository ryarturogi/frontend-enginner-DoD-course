import { allowed, type Input } from "../13-monitoring-observability/start";

export type { Input };

const MAX_LENGTH = 200;

export function toLogLine(event: string, input: Input): string {
  const fields = "error" in input ? { ...input, errorName: nameOf(input.error) } : input;
  const safe = allowed.flatMap((name) => {
    const value = clean(name, fields[name]);
    return value === undefined ? [] : [[name, value]];
  });
  return JSON.stringify({ event, ...Object.fromEntries(safe) });
}

function clean(name: string, value: unknown): string | number | undefined {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return undefined;
  const text = name === "route" ? (value.split(/[?#]/)[0] ?? "") : value;
  return text.slice(0, MAX_LENGTH);
}

function nameOf(error: unknown): string {
  return error instanceof Error ? error.name : "Unknown";
}
