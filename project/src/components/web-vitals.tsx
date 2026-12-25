"use client";

import { useReportWebVitals } from "next/web-vitals";

const reported = new Set(["CLS", "FCP", "INP", "LCP", "TTFB"]);
const routes = new Set(["/", "/cart", "/checkout/address", "/checkout/payment"]);

/** Sends the pattern of the route, never the address itself: an order number is customer data. */
function routePattern(path: string): string {
  if (routes.has(path)) return path;
  return path.startsWith("/orders/") ? "/orders/[id]" : "other";
}

// Outside the component on purpose: a new function on each render would report values twice.
const report: Parameters<typeof useReportWebVitals>[0] = ({
  name,
  value,
  rating,
  navigationURL,
}) => {
  if (!reported.has(name)) return;
  // The person may be on the next page already. The metric knows which page it measured.
  const page = new URL(navigationURL ?? location.href, location.origin);
  const body = { metric: name, value, rating, route: routePattern(page.pathname) };
  // sendBeacon still delivers when the page is closing, which is when CLS and INP are final.
  navigator.sendBeacon("/api/vitals", JSON.stringify(body));
};

export function WebVitals() {
  useReportWebVitals(report);
  return null;
}
