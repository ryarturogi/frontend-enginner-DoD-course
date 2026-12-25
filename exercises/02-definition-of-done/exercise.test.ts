import { expect, it } from "vitest";
import { decide, type Item } from "#work/02-definition-of-done";

const today = "2026-12-25";
const passing: Item = { id: "types", kind: "automatic", result: "pass" };
const failing: Item = { id: "e2e", kind: "automatic", result: "fail" };
const exception = { owner: "Ana", reason: "The test server is down", expires: "2026-12-31" };

it("is done when everything passed", () => {
  expect(decide([passing], today)).toEqual({ isDone: true, blocking: [], excused: [] });
});

it("is blocked by a failure", () => {
  expect(decide([passing, failing], today)).toMatchObject({ isDone: false, blocking: ["e2e"] });
});

it("treats a check that never ran as not passed", () => {
  const skipped: Item = { ...failing, result: "unknown" };
  expect(decide([skipped], today).blocking).toEqual(["e2e"]);
});

it("waits for the questions that people must answer", () => {
  const question: Item = { id: "review", kind: "human", result: "unknown" };
  expect(decide([passing, question], today).isDone).toBe(false);
});

it("accepts an exception and keeps it visible", () => {
  expect(decide([{ ...failing, exception }], today)).toEqual({
    isDone: true,
    blocking: [],
    excused: ["e2e"],
  });
});

it("accepts an exception on its last day and not after", () => {
  const item = { ...failing, exception };
  expect(decide([item], "2026-12-31").isDone).toBe(true);
  expect(decide([item], "2027-01-01").isDone).toBe(false);
});

it("refuses an exception that nobody owns or explains", () => {
  expect(decide([{ ...failing, exception: { ...exception, owner: " " } }], today).isDone).toBe(
    false,
  );
  expect(decide([{ ...failing, exception: { ...exception, reason: "" } }], today).isDone).toBe(
    false,
  );
});

it("is not done when nothing was checked", () => {
  expect(decide([], today).isDone).toBe(false);
});
