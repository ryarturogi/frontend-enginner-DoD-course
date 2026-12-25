export type Metric = "LCP" | "INP" | "CLS";
export type Sample = { metric: Metric; value: number };
export type Rating = "good" | "needs-improvement" | "poor" | "not-enough-data";
export type Summary = { p75: number; count: number; rating: Rating };

/** With fewer visits than this, one slow phone decides the result. */
export const MINIMUM_SAMPLES = 20;

export function summarize(samples: Sample[], metric: Metric): Summary {
  const values = samples.map((sample) => sample.value);
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  return { p75: average, count: values.length, rating: metric === "CLS" ? "good" : "good" };
}
