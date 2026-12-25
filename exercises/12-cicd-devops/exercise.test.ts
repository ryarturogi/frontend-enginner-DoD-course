import { expect, it } from "vitest";
import { type Flag, isEnabled } from "#work/12-cicd-devops";

const customers = Array.from({ length: 10_000 }, (_, index) => `customer-${index}`);
const flag = (percentage: number, key = "new-payment"): Flag => ({ key, percentage, always: [] });
const enabledFor = (which: Flag) => customers.filter((id) => isEnabled(which, id));

it("gives the same customer the same answer every time", () => {
  expect(enabledFor(flag(50))).toEqual(enabledFor(flag(50)));
});

it.each([1, 10, 50])("reaches about %s% of the customers", (percentage) => {
  const share = (enabledFor(flag(percentage)).length / customers.length) * 100;
  expect(Math.abs(share - percentage)).toBeLessThan(2);
});

it("means nobody at 0 and everybody at 100", () => {
  expect(enabledFor(flag(0))).toHaveLength(0);
  expect(enabledFor(flag(100))).toHaveLength(customers.length);
});

it("keeps everyone who already had it when the percentage grows", () => {
  const after = new Set(enabledFor(flag(25)));
  expect(enabledFor(flag(10)).every((id) => after.has(id))).toBe(true);
});

it("picks other people for another flag, so the same ones do not get every risk", () => {
  const first = new Set(enabledFor(flag(10, "new-payment")));
  const both = enabledFor(flag(10, "new-search")).filter((id) => first.has(id));
  expect(both.length).toBeLessThan(first.size / 2);
});

it("always includes the people on the list", () => {
  expect(isEnabled({ ...flag(0), always: ["ana"] }, "ana")).toBe(true);
});
