import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutSteps } from "@/components/checkout-steps";
import { OrderSummary } from "@/components/order-summary";
import { PageHeading } from "@/components/page-heading";
import { readSession } from "@/server/current-session";
import { saveAddress } from "../actions";
import { AddressForm } from "./address-form";

export const metadata: Metadata = { title: "Address" };

export default async function AddressPage() {
  const session = await readSession();
  if (!session?.cart.length) redirect("/cart");

  return (
    <>
      <CheckoutSteps current="address" />
      <PageHeading>Where should we send it?</PageHeading>
      <div className="split">
        <OrderSummary cart={session.cart} />
        <AddressForm action={saveAddress} saved={session.address ?? {}} />
      </div>
    </>
  );
}
