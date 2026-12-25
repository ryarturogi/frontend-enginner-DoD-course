import {
  type Metric,
  MINIMUM_SAMPLES,
  type Rating,
  type Sample,
  type Summary,
} from "../06-performance-monitoring/start";

export type { Metric, Sample };

/** The limits from web.dev/articles/vitals. A value equal to the limit is still inside it. */
const limits: Record<Metric, { good: number; poor: number }> = {
  LCP: { good: 2500, poor: 4000 },
  INP: { good: 200, poor: 500 },
  CLS: { good: 0.1, poor: 0.25 },
};

export function summarize(samples: Sample[], metric: Metric): Summary {
  const values = samples
    .filter((sample) => sample.metric === metric)
    .map((sample) => sample.value)
    .sort((a, b) => a - b);

  const count = values.length;
  // The smallest value that at least 75% of the visits stay at or under.
  const p75 = values[Math.ceil(count * 0.75) - 1] ?? 0;
  return { p75, count, rating: count < MINIMUM_SAMPLES ? "not-enough-data" : rate(p75, metric) };
}

function rate(value: number, metric: Metric): Rating {
  if (value <= limits[metric].good) return "good";
  return value <= limits[metric].poor ? "needs-improvement" : "poor";
}
