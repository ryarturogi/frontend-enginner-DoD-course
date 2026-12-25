import { test as base, expect, type Page } from "@playwright/test";
import { testCards } from "../src/domain/test-cards";

export { expect };

/** The steps a customer takes, in the words that customer sees. */
export class Shop {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async addToCart(product: string) {
    await this.page.goto("/");
    const card = this.page.getByRole("listitem").filter({ hasText: product });
    await card.getByRole("button").click();
    await expect(card.getByText("1 in cart")).toBeVisible();
  }

  async goToAddress() {
    await this.page.goto("/cart");
    await this.page.getByRole("link", { name: "Continue to address" }).click();
    await expect(this.page.getByRole("heading", { level: 1 })).toHaveText(
      "Where should we send it?",
    );
  }

  async fillAddress() {
    await this.page.getByLabel("Full name").fill("Ana Prueba");
    await this.page.getByLabel("Email").fill("ana@example.com");
    await this.page.getByLabel("Street and number").fill("Calle Inventada 12");
    await this.page.getByLabel("City").fill("Santiago");
    await this.page.getByLabel("Postal code").fill("51000");
    await this.page.getByLabel("Country").selectOption("DO");
  }

  async continueToPayment() {
    await this.page.getByRole("button", { name: "Continue to payment" }).click();
    await expect(this.page.getByRole("heading", { level: 1 })).toHaveText(
      "How do you want to pay?",
    );
  }

  async fillCard(kind: keyof typeof testCards) {
    await this.page.getByLabel("Name on card").fill("Ana Prueba");
    await this.page.getByLabel("Card number").fill(testCards[kind]);
    await this.page.getByLabel("Expiry date").fill("12/39");
    await this.page.getByLabel("Security code").fill("123");
  }

  async reachPayment() {
    await this.addToCart("Field notebook");
    await this.goToAddress();
    await this.fillAddress();
    await this.continueToPayment();
  }

  payButton() {
    return this.page.getByRole("button", { name: /^Pay/ });
  }

  /** Next.js adds its own empty alert for route changes, so look only inside the page. */
  problem() {
    return this.page.getByRole("main").getByRole("alert");
  }

  async expectOrderPlaced() {
    await expect(this.page.getByRole("heading", { level: 1 })).toHaveText(
      "Thank you. Your order is placed.",
    );
  }
}

type Fixtures = { shop: Shop; browserProblems: string[] };

export const test = base.extend<Fixtures>({
  shop: async ({ page }, use) => use(new Shop(page)),

  // Every test fails if the browser reports an error, and a blocked script or style is one.
  browserProblems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
      page.on("pageerror", (error) => problems.push(error.message));
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
