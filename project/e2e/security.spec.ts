import { expect, test } from "./shop";

test.describe("security", { tag: "@security" }, () => {
  test("sends a strict policy with a new nonce each time", async ({ request }) => {
    const policies = await Promise.all(
      [1, 2].map(async () => (await request.get("/")).headers()["content-security-policy"] ?? ""),
    );
    const nonces = policies.map((policy) => /'nonce-([^']+)'/.exec(policy)?.[1]);

    expect(policies[0]).not.toContain("unsafe");
    expect(policies[0]).toContain("frame-ancestors 'none'");
    expect(nonces[0]).toBeTruthy();
    expect(nonces[0]).not.toBe(nonces[1]);
  });

  test("sends the fixed headers, and does not name the framework", async ({ request }) => {
    const headers = (await request.get("/")).headers();
    expect(headers["strict-transport-security"]).toContain("max-age=63072000");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("the browser refuses a script without the nonce", async ({ page, browserProblems }) => {
    await page.goto("/");
    const didRun = await page.evaluate(() => {
      document.body.insertAdjacentHTML("beforeend", '<img src="x" onerror="window.hacked = true">');
      return new Promise((resolve) => setTimeout(() => resolve("hacked" in window), 300));
    });

    expect(didRun).toBe(false);
    expect(browserProblems.some((text) => /Content.Security.Policy/i.test(text))).toBe(true);
    browserProblems.length = 0;
  });

  test("shows what a person typed as text, never as HTML", async ({ page, shop }) => {
    await shop.addToCart("Field notebook");
    await shop.goToAddress();
    await shop.fillAddress();
    await page.getByLabel("Street and number").fill("<b id='injected'>12</b>");
    await shop.continueToPayment();

    await expect(page.getByText("<b id='injected'>12</b>")).toBeVisible();
    await expect(page.locator("#injected")).toHaveCount(0);
  });

  test("the session cookie is out of reach for scripts", async ({ page, shop }) => {
    await shop.addToCart("Field notebook");
    const cookie = (await page.context().cookies()).find(({ name }) => name === "session");
    expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  });

  test("another browser cannot open an order", async ({ page, shop, browser }) => {
    await shop.reachPayment();
    await shop.fillCard("approved");
    await shop.payButton().click();
    await shop.expectOrderPlaced();

    const stranger = await browser.newContext();
    const response = await stranger.request.get(page.url());
    expect(response.status()).toBe(404);
    expect(await response.text()).not.toContain("Ana Prueba");
    await stranger.close();
  });

  test("a crash shows a code and hides the reason", async ({ page, browserProblems }) => {
    const response = await page.goto("/fault");
    expect(response?.status()).toBe(500);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Something went wrong on our side",
    );
    await expect(page.getByText(/mention code/)).toBeVisible();
    expect(await page.content()).not.toContain("Deliberate failure");
    browserProblems.length = 0;
  });

  test("the metrics endpoint refuses anything it does not expect", async ({ request }) => {
    const good = { metric: "LCP", value: 900, rating: "good", route: "/cart" };
    expect((await request.post("/api/vitals", { data: good })).status()).toBe(204);
    const unknownRoute = { ...good, route: "/orders/QF-SECRET" };
    expect((await request.post("/api/vitals", { data: unknownRoute })).status()).toBe(400);
    const huge = { ...good, padding: "x".repeat(2000) };
    expect((await request.post("/api/vitals", { data: huge })).status()).toBe(413);
  });
});
