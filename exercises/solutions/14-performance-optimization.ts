import type { Cache, CacheOptions } from "../14-performance-optimization/start";

export function createCache<Value>(
  load: (key: string) => Promise<Value>,
  { freshMs, staleMs, now }: CacheOptions,
): Cache<Value> {
  const values = new Map<string, { value: Value; savedAt: number }>();
  const loading = new Map<string, Promise<Value>>();

  function refresh(key: string): Promise<Value> {
    const running = loading.get(key);
    if (running) return running;

    const request = load(key)
      .then((value) => {
        values.set(key, { value, savedAt: now() });
        return value;
      })
      .finally(() => loading.delete(key));
    loading.set(key, request);
    return request;
  }

  return {
    async get(key) {
      const saved = values.get(key);
      const age = saved ? now() - saved.savedAt : Number.POSITIVE_INFINITY;
      if (!saved || age >= staleMs) return refresh(key);
      // Nobody waits for this refresh, so nobody would catch its error.
      if (age >= freshMs) refresh(key).catch(() => {});
      return saved.value;
    },
  };
}
