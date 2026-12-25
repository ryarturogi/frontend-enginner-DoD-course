import { expect, test } from "./shop";

test.describe("buying something", { tag: "@journey" }, () => {
  test("goes from an empty cart to a placed order", async ({ page, shop }) => {
    await page.goto("/cart");
    await expect(page.getByText("Your cart is empty")).toBeVisible();

    await shop.reachPayment();
    await shop.fillCard("approved");
    await shop.payButton().click();

    await shop.expectOrderPlaced();
    await expect(page.getByText("Field notebook")).toBeVisible();
    await expect(page.getByRole("link", { name: "Cart 0 items" })).toBeVisible();
  });

  test("shows a new quantity before the server answers", async ({ page, shop }) => {
    await shop.addToCart("Field notebook");
    await page.goto("/cart");
    const answer = Promise.withResolvers<void>();
    await page.route("/cart", async (route) => {
      if (route.request().method() === "POST") await answer.promise;
      await route.continue();
    });

    await page.getByRole("button", { name: "One more Field notebook" }).click();

    await expect(page.getByRole("region", { name: "Totals" }).getByText("$35.00")).toBeVisible();
    await expect(page.getByRole("link", { name: "Cart 1 item" })).toBeVisible();
    answer.resolve();
    await expect(page.getByRole("link", { name: "Cart 2 items" })).toBeVisible();
  });

  test("explains a declined card and accepts another one", async ({ page, shop }) => {
    await shop.reachPayment();
    await shop.fillCard("declined");
    await shop.payButton().click();

    await expect(shop.problem()).toContainText("declined and nothing was charged");
    await expect(page.getByLabel("Name on card")).toHaveValue("Ana Prueba");

    await shop.fillCard("approved");
    await shop.payButton().click();
    await shop.expectOrderPlaced();
  });

  test("recovers when the payment service does not answer", async ({ shop }) => {
    await shop.reachPayment();
    await shop.fillCard("unanswered");
    await shop.payButton().click();
    await expect(shop.problem()).toContainText("did not answer in time");

    await shop.payButton().click();
    await shop.expectOrderPlaced();
  });

  test("refuses to charge when the cart changed in another tab", async ({ page, shop }) => {
    await shop.reachPayment();
    const otherTab = await page.context().newPage();
    await otherTab.goto("/cart");
    await otherTab.getByRole("button", { name: "One more Field notebook" }).click();
    await expect(otherTab.getByRole("link", { name: "Cart 2 items" })).toBeVisible();

    await shop.fillCard("approved");
    await shop.payButton().click();
    await expect(shop.problem()).toContainText("Your cart changed in another tab");
  });

  test("sends people back when a step is missing", async ({ page, shop }) => {
    await page.goto("/checkout/payment");
    await expect(page).toHaveURL("/cart");

    await shop.addToCart("Desk pad");
    await page.goto("/checkout/payment");
    await expect(page).toHaveURL("/checkout/address");
  });
});

test.describe("without JavaScript", { tag: "@journey" }, () => {
  test.use({ javaScriptEnabled: false });

  test("the whole purchase still works", async ({ page, shop }) => {
    await shop.reachPayment();
    await shop.fillCard("approved");
    await shop.payButton().click();
    await shop.expectOrderPlaced();
    await expect(page.getByText("QF-")).toBeVisible();
  });
});
