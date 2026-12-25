import { expect, it, vi } from "vitest";
import { createCache } from "#work/14-performance-optimization";

function setup() {
  let time = 0;
  let version = 0;
  const load = vi.fn(async (key: string) => `${key} v${++version}`);
  const cache = createCache(load, { freshMs: 100, staleMs: 1000, now: () => time });
  const settle = () => new Promise((resolve) => setTimeout(resolve));
  return { load, cache, settle, moveTo: (ms: number) => (time = ms) };
}

it("loads once while the value is fresh", async () => {
  const { cache, load, moveTo } = setup();
  await cache.get("a");
  moveTo(99);
  await expect(cache.get("a")).resolves.toBe("a v1");
  expect(load).toHaveBeenCalledTimes(1);
});

it("keeps keys apart", async () => {
  const { cache } = setup();
  await expect(cache.get("a")).resolves.toBe("a v1");
  await expect(cache.get("b")).resolves.toBe("b v2");
});

it("shares one load between callers that arrive together", async () => {
  const { cache, load } = setup();
  await Promise.all([cache.get("a"), cache.get("a"), cache.get("a")]);
  expect(load).toHaveBeenCalledTimes(1);
});

it("answers with the old value at once and refreshes it once", async () => {
  const { cache, load, settle, moveTo } = setup();
  await cache.get("a");
  moveTo(500);
  await expect(Promise.all([cache.get("a"), cache.get("a")])).resolves.toEqual(["a v1", "a v1"]);
  await settle();
  await expect(cache.get("a")).resolves.toBe("a v2");
  expect(load).toHaveBeenCalledTimes(2);
});

it("waits for a new value when the old one is too old", async () => {
  const { cache, moveTo } = setup();
  await cache.get("a");
  moveTo(1000);
  await expect(cache.get("a")).resolves.toBe("a v2");
});

it("keeps the old value when a refresh fails", async () => {
  const { cache, load, settle, moveTo } = setup();
  await cache.get("a");
  moveTo(500);
  load.mockRejectedValueOnce(new Error("network"));
  await expect(cache.get("a")).resolves.toBe("a v1");
  await settle();
  await expect(cache.get("a")).resolves.toBe("a v1");
});

it("does not remember a failure", async () => {
  const { cache, load } = setup();
  load.mockRejectedValueOnce(new Error("network"));
  await expect(cache.get("a")).rejects.toThrow("network");
  await expect(cache.get("a")).resolves.toBe("a v1");
});
