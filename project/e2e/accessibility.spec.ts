import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./shop";

async function expectNoViolations(page: Page) {
  // After a client navigation Next.js streams the title a moment later than the content.
  await expect(page).toHaveTitle(/Quillfen/);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  const summary = violations.map(
    ({ id, nodes }) => `${id}: ${nodes.map((n) => n.target).join(", ")}`,
  );
  expect(summary).toEqual([]);
}

test.describe("accessibility", { tag: "@a11y" }, () => {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`no axe violations on any step, ${colorScheme}`, async ({ page, shop }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto("/cart");
      await expectNoViolations(page);

      await shop.addToCart("Field notebook");
      await expectNoViolations(page);
      await page.goto("/cart");
      await expectNoViolations(page);

      await shop.goToAddress();
      await expectNoViolations(page);
      await page.getByRole("button", { name: "Continue to payment" }).click();
      await expect(shop.problem()).toBeVisible();
      await expectNoViolations(page);

      await shop.fillAddress();
      await shop.continueToPayment();
      await expectNoViolations(page);
      await shop.fillCard("approved");
      await shop.payButton().click();
      await shop.expectOrderPlaced();
      await expectNoViolations(page);
    });
  }

  test("a failed form moves focus to the problems, and each one leads to its field", async ({
    page,
    shop,
  }) => {
    await shop.addToCart("Field notebook");
    await shop.goToAddress();
    await page.getByRole("button", { name: "Continue to payment" }).click();

    await expect(shop.problem()).toBeFocused();
    await page.getByRole("link", { name: "Enter your city" }).click();
    await expect(page.getByLabel("City")).toBeFocused();
    await expect(page.getByLabel("City")).toHaveAccessibleDescription("Enter your city");
  });

  test("each step starts at its heading", async ({ page, shop }) => {
    await shop.reachPayment();
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  });

  test("removing a line announces the total and keeps the focus on the page", async ({
    page,
    shop,
  }) => {
    await shop.addToCart("Field notebook");
    await shop.addToCart("Desk pad");
    await page.goto("/cart");
    await page.getByRole("button", { name: "Remove Desk pad" }).click();

    await expect(page.getByRole("status")).toHaveText("Desk pad removed. Total $20.50");
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  });

  test("fits a 320 pixel screen without sideways scrolling", async ({ page, shop }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await shop.reachPayment();
    for (const path of ["/", "/cart", "/checkout/address", "/checkout/payment"]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBe(0);
    }
  });
});

test.describe("keyboard", { tag: "@a11y" }, () => {
  test.skip(({ isMobile }) => isMobile, "A phone has no Tab key");

  test("a whole purchase needs no mouse", async ({ page, shop }) => {
    const type = async (text: string) => {
      await page.keyboard.press("Tab");
      await page.keyboard.type(text);
    };

    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Add Field notebook to cart" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByText("1 in cart")).toBeVisible();

    await page.goto("/checkout/address");
    await page.getByRole("link", { name: "Cart", exact: true }).focus();
    for (const text of ["Ana Prueba", "ana@example.com", "Calle Inventada 12", "", "Santiago"]) {
      await type(text);
    }
    await type("51000");
    await type("Dom");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("How do you want to pay?");

    await page.getByRole("link", { name: "Change address" }).focus();
    for (const text of ["Ana Prueba", "9000000000001009", "12/39", "123"]) await type(text);
    await page.keyboard.press("Enter");
    await shop.expectOrderPlaced();
  });
});
