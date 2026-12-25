import { z } from "zod";
import { log } from "@/server/log";

const MAX_BYTES = 1000;

const vitalSchema = z.object({
  metric: z.enum(["CLS", "FCP", "INP", "LCP", "TTFB"]),
  value: z.number().nonnegative().max(600_000),
  rating: z.enum(["good", "needs-improvement", "poor"]),
  route: z.enum(["/", "/cart", "/checkout/address", "/checkout/payment", "/orders/[id]", "other"]),
});

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? MAX_BYTES + 1) > MAX_BYTES) {
    return new Response(null, { status: 413 });
  }
  const parsed = vitalSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) return new Response(null, { status: 400 });

  log("info", "web.vital", {
    requestId: request.headers.get("x-request-id") ?? "none",
    ...parsed.data,
  });
  return new Response(null, { status: 204 });
}
