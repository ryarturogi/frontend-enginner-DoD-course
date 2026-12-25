import { notFound } from "next/navigation";
import { connection } from "next/server";
import { config } from "@/server/config";

/** Exists so that a test can see the error boundary work. It is a 404 unless FAULT_PAGE is on. */
export default async function FaultPage() {
  await connection();
  if (config.FAULT_PAGE === "off") notFound();
  throw new Error("Deliberate failure");
}
