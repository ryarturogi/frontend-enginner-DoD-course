import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:3200";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // No retries: a test that passes on the second try is telling you something.
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: { baseURL: url, trace: "retain-on-failure" },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
    // Safari on a phone: a second engine, a narrow screen and touch, for the price of one.
    { name: "phone", use: { ...devices["iPhone 13"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    // The production build, because that is what people get. Run `pnpm build` first.
    command: "pnpm start",
    url: `${url}/api/health`,
    reuseExistingServer: false,
    env: { FAULT_PAGE: "on", PAYMENT_TIMEOUT_MS: "1200", FAKE_GATEWAY_DELAY_MS: "200" },
  },
});
