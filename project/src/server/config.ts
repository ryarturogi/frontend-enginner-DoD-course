import "server-only";
import { z } from "zod";

const schema = z.object({
  APP_ORIGIN: z.url().default("http://localhost:3200"),
  PAYMENT_TIMEOUT_MS: z.coerce.number().int().positive().default(4000),
  FAKE_GATEWAY_DELAY_MS: z.coerce.number().int().nonnegative().default(700),
  /** Turns on /fault, a page that always throws, so that a test can see the error boundary. */
  FAULT_PAGE: z.enum(["on", "off"]).default("off"),
});

// Parsed at import time: a wrong value stops the server at start, not a customer at payment.
export const config = schema.parse({
  APP_ORIGIN: process.env.APP_ORIGIN,
  PAYMENT_TIMEOUT_MS: process.env.PAYMENT_TIMEOUT_MS,
  FAKE_GATEWAY_DELAY_MS: process.env.FAKE_GATEWAY_DELAY_MS,
  FAULT_PAGE: process.env.FAULT_PAGE,
});

export const isHttps = config.APP_ORIGIN.startsWith("https://");
