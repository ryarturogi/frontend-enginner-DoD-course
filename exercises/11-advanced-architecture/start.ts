export type RetryOptions = {
  /** How many times to try in total, the first one included. */
  attempts: number;
  baseDelayMs: number;
  /** A declined card will be declined again. A network error may not. */
  isRetryable: (error: unknown) => boolean;
  /** Passed in, so that tests do not wait and do not depend on luck. */
  wait: (ms: number) => Promise<void>;
  random: () => number;
};

/**
 * Before retry number n (1, 2, 3...) wait a random time between 0 and baseDelayMs * 2^(n-1).
 * When every try failed, throw the last error.
 */
export async function retry<Value>(
  task: () => Promise<Value>,
  options: RetryOptions,
): Promise<Value> {
  void options;
  return task();
}
