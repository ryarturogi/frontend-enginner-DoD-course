import type { Instrumentation } from "next";
import { log } from "./server/log";

/**
 * Every server error passes here once. The message and the URL are left out because either can
 * hold what a customer typed. The digest is also on the error page, so support can match the two.
 * Next.js prints the whole error to stderr as well, and that cannot be turned off here. So the rule
 * for this code base is: an error message never carries customer data.
 */
export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? String(error.digest)
      : "none";
  const requestId = request.headers["x-request-id"];

  log("error", "request.failed", {
    requestId: typeof requestId === "string" ? requestId : "none",
    route: context.routePath,
    errorName: error instanceof Error ? error.name : "Unknown",
    digest,
  });
};
