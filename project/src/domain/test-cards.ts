/** Demo numbers in a range that no card network uses. See src/server/payment-gateway.ts. */
export const testCards = {
  approved: "9000 0000 0000 1009",
  declined: "9000 0000 0000 2007",
  unanswered: "9000 0000 0000 3005",
} as const;
