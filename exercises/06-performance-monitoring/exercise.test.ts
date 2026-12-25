import { expect, it } from "vitest";
import { type Metric, type Sample, summarize } from "#work/06-performance-monitoring";

const samples = (metric: Metric, values: number[]): Sample[] =>
  values.map((value) => ({ metric, value }));
const repeat = (value: number, times: number) => Array<number>(times).fill(value);

it("uses the 75th percentile, so that a slow quarter cannot hide in the average", () => {
  const visits = samples("LCP", [...repeat(1000, 14), ...repeat(5000, 6)]);
  expect(summarize(visits, "LCP")).toEqual({ p75: 5000, count: 20, rating: "poor" });
});

it("sorts by size, not by text", () => {
  const visits = samples("LCP", [...repeat(900, 15), ...repeat(1000, 5)]);
  expect(summarize(visits, "LCP").p75).toBe(900);
});

it("ignores the other metrics", () => {
  const visits = [...samples("INP", repeat(100, 20)), ...samples("LCP", repeat(9000, 20))];
  expect(summarize(visits, "INP")).toEqual({ p75: 100, count: 20, rating: "good" });
});

it.each<[Metric, number, string]>([
  ["LCP", 2500, "good"],
  ["LCP", 2501, "needs-improvement"],
  ["LCP", 4000, "needs-improvement"],
  ["LCP", 4001, "poor"],
  ["INP", 200, "good"],
  ["INP", 501, "poor"],
  ["CLS", 0.1, "good"],
  ["CLS", 0.26, "poor"],
])("rates %s of %s as %s", (metric, value, rating) => {
  expect(summarize(samples(metric, repeat(value, 20)), metric).rating).toBe(rating);
});

it("does not judge a page with few visits", () => {
  expect(summarize(samples("LCP", repeat(9000, 19)), "LCP").rating).toBe("not-enough-data");
  expect(summarize([], "LCP")).toEqual({ p75: 0, count: 0, rating: "not-enough-data" });
});

it("leaves the samples in their order", () => {
  const visits = samples("LCP", [3, 1, 2]);
  summarize(visits, "LCP");
  expect(visits.map(({ value }) => value)).toEqual([3, 1, 2]);
});
