import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckoutSteps } from "@/components/checkout-steps";
import { OrderSummary } from "@/components/order-summary";
import { PageHeading } from "@/components/page-heading";
import { priceCart } from "@/domain/cart";
import { formatMoney } from "@/domain/money";
import { readSession } from "@/server/current-session";
import { pay } from "../actions";
import styles from "./payment.module.css";
import { PaymentForm } from "./payment-form";

export const metadata: Metadata = { title: "Payment" };

export default async function PaymentPage() {
  const session = await readSession();
  if (!session?.cart.length) redirect("/cart");
  if (!session.address) redirect("/checkout/address");

  const { line1, city, postalCode } = session.address;
  const total = formatMoney(priceCart(session.cart).totalCents);

  return (
    <>
      <CheckoutSteps current="payment" />
      <PageHeading>How do you want to pay?</PageHeading>
      <div className="split">
        <OrderSummary cart={session.cart} />
        <div>
          <p className={styles.destination}>
            Sending to {line1}, {city} {postalCode}.{" "}
            <Link href="/checkout/address">Change address</Link>
          </p>
          <PaymentForm action={pay} checkoutId={session.checkoutId} total={total} />
        </div>
      </div>
    </>
  );
}
