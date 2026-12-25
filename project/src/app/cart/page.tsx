import type { Metadata } from "next";
import { readSession } from "@/server/current-session";
import { changeQuantity } from "./actions";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const session = await readSession();
  return <CartView cart={session?.cart ?? []} changeQuantity={changeQuantity} />;
}
