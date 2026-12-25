import { expect, it } from "vitest";
import { type Input, toLogLine } from "#work/13-monitoring-observability";

const line = (input: Input) => JSON.parse(toLogLine("payment.failed", input));

it("keeps the event and the allowed fields", () => {
  const input = { requestId: "r1", durationMs: 40 };
  expect(line(input)).toEqual({ event: "payment.failed", ...input });
});

it("drops a field that is not on the list", () => {
  expect(line({ requestId: "r1", email: "ana@example.com" })).toEqual({
    event: "payment.failed",
    requestId: "r1",
  });
});

it("drops an object that hides in an allowed field", () => {
  expect(line({ requestId: { email: "ana@example.com" } })).toEqual({ event: "payment.failed" });
});

it("keeps the name of an error and not its message", () => {
  const error = new TypeError("Cannot send to ana@example.com");
  expect(line({ error })).toEqual({ event: "payment.failed", errorName: "TypeError" });
});

it("survives something thrown that is not an error", () => {
  expect(line({ error: "ana@example.com failed" })).toEqual({
    event: "payment.failed",
    errorName: "Unknown",
  });
});

it.each(["/search?q=ana@example.com", "/search#ana@example.com"])(
  "cleans the route %s",
  (route) => {
    expect(line({ route }).route).toBe("/search");
  },
);

it("stays on one line and has a limit", () => {
  expect(toLogLine("payment.failed", { requestId: "a\nfake line" })).not.toContain("\n");
  expect(line({ requestId: "x".repeat(5000) }).requestId).toHaveLength(200);
});

it("does not let a field replace the event", () => {
  expect(line({ event: "all.good" }).event).toBe("payment.failed");
});
