import { createHash } from "node:crypto";
import type { Flag } from "../12-cicd-devops/start";

export type { Flag };

export function isEnabled(flag: Flag, customerId: string): boolean {
  return flag.always.includes(customerId) || position(flag.key, customerId) < flag.percentage;
}

/** A fixed place from 0 to 100 for each customer and flag. Raising the percentage moves the line. */
function position(key: string, customerId: string): number {
  const hash = createHash("sha256").update(`${key}:${customerId}`).digest();
  return (hash.readUInt32BE(0) / 2 ** 32) * 100;
}
