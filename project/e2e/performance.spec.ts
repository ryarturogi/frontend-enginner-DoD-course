import { gzipSync } from "node:zlib";
import type { Page } from "@playwright/test";
import { expect, test } from "./shop";

/**
 * Sizes do not change between runs, so their limits sit close to the real numbers. Times on a test
 * machine only catch disasters: the real ones come from people, through /api/vitals.
 */
const budget = { scriptKb: 150, styleKb: 5, fontKb: 20, lcpMs: 2500, cls: 0.1 };

async function measure(page: Page, path: string) {
  const loaded: Promise<{ type: string; bytes: number }>[] = [];
  page.on("response", (response) => {
    const type = response.request().resourceType();
    if (!["script", "stylesheet", "font"].includes(type)) return;
    loaded.push(
      response.body().then((body) => ({
        type,
        // Fonts are compressed already. The rest travels compressed, so that is what we count.
        bytes: type === "font" ? body.length : gzipSync(body).length,
      })),
    );
  });

  await page.goto(path, { waitUntil: "networkidle" });
  const files = await Promise.all(loaded);
  const kb = (wanted: string) =>
    Math.round(
      files.reduce((sum, { type, bytes }) => sum + (type === wanted ? bytes : 0), 0) / 1024,
    );

  const vitals = await page.evaluate(
    () =>
      new Promise<{ lcpMs: number; cls: number }>((resolve) => {
        const result = { lcpMs: 0, cls: 0 };
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) result.lcpMs = Math.round(entry.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            result.cls += (entry as PerformanceEntry & { value: number }).value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(result), 300);
      }),
  );
  return { scriptKb: kb("script"), styleKb: kb("stylesheet"), fontKb: kb("font"), ...vitals };
}

test.describe("performance budget", { tag: "@performance" }, () => {
  test.skip(({ browserName }) => browserName !== "chromium", "Only Chromium reports layout shifts");

  for (const path of ["/", "/cart", "/checkout/address", "/checkout/payment"]) {
    test(`${path} stays inside its budget`, async ({ page, shop }) => {
      await shop.reachPayment();
      const fresh = await page.context().newPage();
      const result = await measure(fresh, path);
      test.info().annotations.push({ type: "measured", description: JSON.stringify(result) });

      for (const [name, limit] of Object.entries(budget)) {
        expect.soft(result[name as keyof typeof budget], name).toBeLessThanOrEqual(limit);
      }
    });
  }
});
